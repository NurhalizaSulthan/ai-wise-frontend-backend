// Suggested location in your project: components/monitoring/DeviceInfo.tsx
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  formatRelativeTime,
  getDeviceByPublicId,
  isOnline,
} from "@/lib/devices";
import { useDeviceDetail } from "@/hooks/useDevices";
import { useWorkerDetail } from "@/hooks/useWorkers";

/* ----------------------------- WebSocket hook ----------------------------- */

type ConnectionState =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";

// if the data structure different, just change this to match the arrived one
interface SensorData {
  acc_x: number;
  acc_y: number;
  acc_z: number;

  gyro_x: number;
  gyro_y: number;
  gyro_z: number;

  roll: number;
  pitch: number;
  yaw: number;

  total: number;

  temp: number;
  hum: number;

  bpm: number;
  spo2: number;

  lat: number;
  lng: number;

  bat: number;
  chg: number;

  fall: boolean;
  fall_status: "PRE-FALL" | "NORMAL";
  fall_prob: string;

  received_at: number; // waktu pesan diterima di client
}

// Base URL WITHOUT the "/ws" suffix: the path below already adds /ws/mobile/...
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";
const MAX_RETRIES = 10; // after this many failed attempts -> "disconnected"
const BASE_DELAY = 1000; // ms, doubles on each retry
const MAX_DELAY = 10000; // ms
const TIME_ZONE = "Asia/Makassar"; // fixed so server and client render the same

function useSensorSocket(
  macAddress: string | undefined,
  publicId: string | undefined,
) {
  const [data, setData] = useState<SensorData | null>(null);
  const [state, setState] = useState<ConnectionState>("connecting");
  const [retryCount, setRetryCount] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retriesRef = useRef(0);
  const stoppedRef = useRef(false);
  const connectRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!macAddress) return;

    stoppedRef.current = false;
    retriesRef.current = 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRetryCount(0);
    setData(null);

    const url = `${WS_URL}/api/v1/ws/mobile/${encodeURIComponent(macAddress)}`;

    const connect = () => {
      if (stoppedRef.current) return;
      setState(retriesRef.current === 0 ? "connecting" : "reconnecting");

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        retriesRef.current = 0;
        setRetryCount(0);
        setState("connected");
      };

      ws.onmessage = (event) => {
        try {
          const raw = JSON.parse(event.data);
          const m = raw?.data ?? raw;

          if (typeof m.acc_x !== "number") return;

          setData({
            acc_x: m.acc_x,
            acc_y: m.acc_y,
            acc_z: m.acc_z,
            gyro_x: m.gyro_x,
            gyro_y: m.gyro_y,
            gyro_z: m.gyro_z,
            pitch: m.pitch,
            roll: m.roll,
            yaw: m.yaw,
            total: m.total,
            temp: m.temp,
            hum: m.hum,
            bpm: m.bpm,
            spo2: m.spo2,
            lat: m.lat,
            lng: m.lng,
            bat: m.bat,
            chg: m.chg,
            fall: m.fall,
            fall_status:
              String(m.fall_status).toUpperCase() === "PRE-FALL"
                ? "PRE-FALL"
                : "NORMAL",
            fall_prob: m.fall_prob,
            received_at: Date.now(),
          });
        } catch {
          console.error("Pesan WebSocket tidak valid:", event.data);
        }
      };

      ws.onerror = () => ws.close();

      ws.onclose = () => {
        if (stoppedRef.current) return;

        if (retriesRef.current >= MAX_RETRIES) {
          setState("disconnected");
          return;
        }

        const delay = Math.min(BASE_DELAY * 2 ** retriesRef.current, MAX_DELAY);
        retriesRef.current += 1;
        setRetryCount(retriesRef.current);
        setState("reconnecting");
        timerRef.current = setTimeout(connect, delay);
      };
    };

    connectRef.current = connect;
    connect();

    return () => {
      stoppedRef.current = true;
      if (timerRef.current) clearTimeout(timerRef.current);

      const ws = wsRef.current;
      if (!ws) return;

      // Detach handlers so a late "close" from this old socket can't
      // trigger a reconnect after a Strict Mode remount.
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;

      if (ws.readyState === WebSocket.CONNECTING) {
        // Closing a socket that is still connecting causes the browser
        // warning "connection was interrupted while the page was loading".
        // Wait until it opens, then close it.
        ws.onopen = () => ws.close();
      } else {
        ws.close();
      }
    };
  }, [macAddress, publicId]);

  // Manual retry, shown after automatic retries are exhausted
  const reconnect = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    retriesRef.current = 0;
    setRetryCount(0);
    connectRef.current();
  }, []);

  return { data, state, retryCount, reconnect };
}

/**
 * Returns null during SSR and the first client render (so both match),
 * then the current timestamp, refreshed every `intervalMs`.
 * Anything that depends on "now" must only be rendered when this is non-null.
 */
function useClientNow(intervalMs = 5000): number | null {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const first = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs]);

  return now;
}

/* --------------------------------- Helpers -------------------------------- */

const CONNECTION_STYLES: Record<
  ConnectionState,
  { label: string; badge: string; dot: string }
> = {
  connected: {
    label: "Terhubung",
    badge:
      "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    dot: "bg-green-500",
  },
  connecting: {
    label: "Menghubungkan...",
    badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    dot: "bg-blue-500 animate-pulse",
  },
  reconnecting: {
    label: "Menghubungkan ulang...",
    badge:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    dot: "bg-amber-500 animate-pulse",
  },
  disconnected: {
    label: "Terputus",
    badge: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    dot: "bg-red-500",
  },
};

const fmt = (n: number | null | undefined, digits = 2) =>
  typeof n === "number" && Number.isFinite(n) ? n.toFixed(digits) : "-";

const formatDateTime = (value: string | number | Date) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  });

const Metric = ({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) => (
  <div className="rounded-xl bg-gray-50 px-3 py-2 dark:bg-white/[0.04]">
    <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
    <p className="mt-0.5 font-mono text-sm text-gray-800 dark:text-gray-200">
      {value}
      {unit && (
        <span className="ml-1 text-xs text-gray-400 dark:text-gray-500">
          {unit}
        </span>
      )}
    </p>
  </div>
);

const SensorGroup = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div>
    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
      {title}
    </h4>
    <div className="grid grid-cols-3 gap-2">{children}</div>
  </div>
);

/* -------------------------------- Component ------------------------------- */

interface DeviceInfoProps {
  publicId: string;
}

export const DeviceInfo = ({ publicId }: DeviceInfoProps) => {
  // Swap getDeviceByPublicId for a real fetch (e.g. GET /api/devices/[publicId])
  // once the endpoint is ready.
  // const device = getDeviceByPublicId(publicId);
  // Hooks must run before any early return

  // const deviceDetailData = useDeviceDetail(publicId);
  const workerDetailResp = useWorkerDetail(publicId);
  const workerData = workerDetailResp.data;
  const deviceDetail = workerData?.device;

  const { data, state, retryCount, reconnect } = useSensorSocket(
    // device?.macAddress,
    // device.publicId,
    deviceDetail?.mac_address,
    deviceDetail?.public_id,
  );
  const now = useClientNow();
  const mounted = now !== null;

  if (!deviceDetail) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-white/[0.03]">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Perangkat dengan ID tersebut tidak ditemukan.
        </p>
        <Link
          href="/monitoring"
          className="mt-3 inline-block text-sm font-medium text-green-600 hover:underline dark:text-green-400"
        >
          Kembali ke daftar perangkat
        </Link>
      </div>
    );
  }

  // ************************ UNTUK SEKARANG TIDAK ADA FIELD last_seen *********************************************
  // Depends on "now", so it is only computed on the client after mount.
  // Server and first client render both show "Offline" / "-" -> no mismatch.
  // const online = mounted && isOnline(deviceDetail.lastSeenAt);

  // ********** ONLINE UNTUK SEKARANG UPDATE KEMBALI NANTI*******************
  const online = deviceDetail.status == "aktif";

  // const lastSeenText = mounted
  //   ? formatRelativeTime(deviceDetail.lastSeenAt)
  //   : "-";
  const conn = CONNECTION_STYLES[state];
  // const fell = data?.fall_status === "PRE-FALL";
  const fell = data?.fall;

  const details: { label: string; value: string }[] = [
    { label: "Public ID", value: deviceDetail.public_id },
    { label: "MAC Address", value: deviceDetail.mac_address },
    { label: "Nama Pekerja", value: workerData.nama },
    //   { label: "ID Pekerja", value: String(deviceDetail.pekerjaId) },
    //   { label: "Terakhir Aktif", value: lastSeenText },
    {
      label: "Terdaftar Sejak",
      value: formatDateTime(deviceDetail.created_at),
    },
    {
      label: "Terakhir Diperbarui",
      value: formatDateTime(deviceDetail.updated_at),
    },
  ];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <Link
        href="/monitoring"
        className="mb-5 inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12.5 15.5L7 10l5.5-5.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Kembali ke daftar perangkat
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5 dark:border-gray-800">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            {/* {device.pekerjaName} */}
            {deviceDetail.nama}
          </h3>
          <p className="mt-1 font-mono text-sm text-gray-500 dark:text-gray-400">
            {/* {device.macAddress} */}
            {deviceDetail.mac_address}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Device online badge (from device.lastSeenAt) */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              online
                ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                : "bg-gray-100 text-gray-500 dark:bg-gray-500/10 dark:text-gray-400"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                online ? "bg-green-500" : "bg-gray-400"
              }`}
            />
            {online ? "Online" : "Offline"}
          </span>

          {/* WebSocket connection badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${conn.badge}`}
            // title={`${WS_URL}api/v1/ws/mobile/${device.macAddress}`}
            title={`${WS_URL}api/v1/ws/mobile/${deviceDetail.mac_address}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${conn.dot}`} />
            WebSocket: {conn.label}
            {state === "reconnecting" && ` (${retryCount}/${MAX_RETRIES})`}
          </span>

          {state === "disconnected" && (
            <button
              type="button"
              onClick={reconnect}
              className="rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.05]"
            >
              Hubungkan ulang
            </button>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        {details.map((item) => (
          <div key={item.label}>
            <dt className="text-xs font-medium text-gray-400 dark:text-gray-500">
              {item.label}
            </dt>
            <dd className="mt-1 break-all text-sm text-gray-700 dark:text-gray-300">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* ------------------------- Live sensor data ------------------------- */}
      <div className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
        {/* Section heading */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
              Monitoring Real-time
            </h4>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              Data sensor yang diterima dari perangkat
            </p>
          </div>

          {data && (
            <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 dark:bg-white/[0.04]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Terakhir diterima:{" "}
                {new Date(data.received_at).toLocaleTimeString("id-ID", {
                  timeZone: TIME_ZONE,
                })}
              </span>
            </div>
          )}
        </div>

        {!data ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 px-4 py-12 dark:border-gray-700">
            <div className="mb-3 rounded-full bg-gray-100 p-3 dark:bg-white/[0.05]">
              <svg
                className="h-6 w-6 text-gray-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path
                  d="M12 3v3m0 12v3M3 12h3m12 0h3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12m0-12.72-2.12 2.12m-8.48 8.48-2.12 2.12"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Belum ada data sensor
            </p>
            <p className="mt-1 text-xs text-gray-400">
              {state === "connected"
                ? "Menunggu pengiriman data dari perangkat..."
                : "Menunggu koneksi WebSocket..."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Worker safety status */}
            <div
              className={`overflow-hidden rounded-2xl border p-5 ${
                fell
                  ? "border-red-200 bg-red-50 dark:border-red-500/20 dark:bg-red-500/[0.08]"
                  : "border-green-200 bg-green-50 dark:border-green-500/20 dark:bg-green-500/[0.08]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      fell
                        ? "text-red-600 dark:text-red-400"
                        : "text-green-600 dark:text-green-400"
                    }`}
                  >
                    Status keselamatan pekerja
                  </p>

                  <h5
                    className={`mt-2 text-2xl font-bold ${
                      fell
                        ? "text-red-700 dark:text-red-400"
                        : "text-green-700 dark:text-green-400"
                    }`}
                  >
                    {fell ? "JATUH TERDETEKSI" : "AMAN"}
                  </h5>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {fell
                      ? "Perangkat mendeteksi indikasi kejadian jatuh."
                      : "Tidak terdeteksi kejadian jatuh."}
                  </p>
                </div>

                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                    fell
                      ? "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400"
                      : "bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400"
                  }`}
                >
                  {fell ? (
                    <svg
                      className="h-7 w-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        d="M12 9v4m0 4h.01M10.3 3.8 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0Z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-7 w-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        d="m5 12 4 4L19 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-4 border-t border-current/10 pt-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Status sensor
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-200">
                    {data.fall_status}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Probabilitas jatuh
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-700 dark:text-gray-200">
                    {fmt(Number(data.fall_prob) * 100, 2)}%
                  </p>
                </div>
              </div>
            </div>

            {/* Main telemetry */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h5 className="text-sm font-semibold text-gray-800 dark:text-white/90">
                  Data Gerakan
                </h5>
                <span className="text-xs text-gray-400">IMU Sensor</span>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <SensorGroup title="Akselerometer">
                  <Metric label="Sumbu X" value={fmt(data.acc_x, 3)} unit="g" />
                  <Metric label="Sumbu Y" value={fmt(data.acc_y, 3)} unit="g" />
                  <Metric label="Sumbu Z" value={fmt(data.acc_z, 3)} unit="g" />
                  <Metric
                    label="Total"
                    value={fmt(data.total, 3)}
                    unit="m/s²"
                  />
                </SensorGroup>

                <SensorGroup title="Giroskop">
                  <Metric
                    label="Sumbu X"
                    value={fmt(data.gyro_x, 2)}
                    unit="°/s"
                  />
                  <Metric
                    label="Sumbu Y"
                    value={fmt(data.gyro_y, 2)}
                    unit="°/s"
                  />
                  <Metric
                    label="Sumbu Z"
                    value={fmt(data.gyro_z, 2)}
                    unit="°/s"
                  />
                </SensorGroup>

                <SensorGroup title="Orientasi">
                  <Metric label="Pitch" value={fmt(data.pitch, 2)} unit="°" />
                  <Metric label="Roll" value={fmt(data.roll, 2)} unit="°" />
                  <Metric label="Yaw" value={fmt(data.yaw, 2)} unit="°" />
                </SensorGroup>

                <SensorGroup title="Kondisi Lingkungan">
                  <Metric
                    label="Temperatur"
                    value={fmt(data.temp, 2)}
                    unit="°C"
                  />
                  <Metric
                    label="Kelembapan"
                    value={fmt(data.hum, 2)}
                    unit="%"
                  />
                </SensorGroup>
              </div>
            </div>

            {/* Worker health */}
            <div>
              <h5 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">
                Kondisi Fisiologis Pekerja
              </h5>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SensorGroup title="Detak Jantung">
                  <Metric label="BPM" value={fmt(data.bpm, 1)} unit="BPM" />
                </SensorGroup>

                <SensorGroup title="Saturasi Oksigen">
                  <Metric label="SpO₂" value={fmt(data.spo2, 1)} unit="%" />
                </SensorGroup>
              </div>
            </div>

            {/* Location and battery */}
            <div>
              <h5 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">
                Lokasi dan Perangkat
              </h5>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SensorGroup title="Posisi Pekerja">
                  <Metric label="Latitude" value={fmt(data.lat, 6)} unit="°" />
                  <Metric label="Longitude" value={fmt(data.lng, 6)} unit="°" />
                </SensorGroup>

                <SensorGroup title="Baterai">
                  <Metric label="Kapasitas" value={fmt(data.bat, 1)} unit="%" />
                  <Metric
                    label="Pengisian"
                    value={data.chg ? "Mengisi" : "Tidak mengisi"}
                  />
                </SensorGroup>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
