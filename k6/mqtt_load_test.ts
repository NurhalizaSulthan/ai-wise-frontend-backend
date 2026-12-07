
import { Client } from "k6/x/mqtt";

const DURATION = 120000
const interval = 1000

export const options = {
  scenarios: {
    first_device: {
      executor: 'constant-vus',
      exec: 'firstDevice',
      vus: 1,
      duration: '120s'
    },
    second_device: {
      executor: 'constant-vus',
      exec: 'secondDevice',
      vus: 1,
      duration: '120s'
    },
    third_device: {
      executor: 'constant-vus',
      exec: 'thirdDevice',
      vus: 1,
      duration: '120s'
    },
    fourth_device: {
      executor: 'constant-vus',
      exec: 'fourthDevice',
      vus: 1,
      duration: '120s'
    },
    fifth_device: {
      executor: 'constant-vus',
      exec: 'fifthDevice',
      vus: 1,
      duration: '120s'
    },
    sixth_device: {
      executor: 'constant-vus',
      exec: 'sixthDevice',
      vus: 1,
      duration: '120s'
    }
  }
  // vus: 1,
  // duration: "30s"
};

export function firstDevice() {
  const client = new Client();

  const topic = "telemetry/d5:23:6a:16:fb:82";

  const startTime = Date.now();
  let intervalID: number;
  let isClosing = false;

  const roundTo = (value: number, decimals: number) => {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  };

  const randomBetween = (min: number, max: number) =>
    Math.random() * (max - min) + min;

  const generateTelemetry = () => {
    const elapsed = Date.now() - startTime;

    const impactCycle = elapsed % 10000;
    const isImpact = impactCycle < 500 && elapsed >= 5000;

    let x, y, z;
    let gx, gy, gz;

    if (isImpact) {
      x = randomBetween(17, 19);
      y = randomBetween(4, 6);
      z = randomBetween(11, 13);

      gx = randomBetween(100, 180);
      gy = randomBetween(-150, -80);
      gz = randomBetween(50, 100);
    } else {
      x = randomBetween(-0.3, 0.3);
      y = randomBetween(-0.3, 0.3);
      z = randomBetween(9.0, 9.3);

      gx = randomBetween(-1.5, 1.5);
      gy = randomBetween(-1.5, 1.5);
      gz = randomBetween(-1.5, 1.5);
    }

    const totalAcc = Math.sqrt(x * x + y * y + z * z);

    const fall = totalAcc > 20.0;

    const fallStatus = fall ? "PRE-FALL" : "NORMAL";
    const fallProb = fall
      ? randomBetween(0.90, 0.99)
      : randomBetween(0.01, 0.10);

    const roll = isImpact
      ? randomBetween(35, 70)
      : randomBetween(-2, 2);

    const pitch = isImpact
      ? randomBetween(-60, -25)
      : randomBetween(-2, 2);

    const yaw = (232 + elapsed / 1000 * 2 + randomBetween(-1, 1)) % 360;

    const temperature = randomBetween(28, 32);
    const humidity = randomBetween(60, 75);

    const bpm = isImpact
      ? randomBetween(100, 125)
      : randomBetween(65, 90);

    const spo2 = randomBetween(96, 100);

    const latitude = -5.1477 + randomBetween(-0.0001, 0.0001);
    const longitude = 119.4327 + randomBetween(-0.0001, 0.0001);

    const battery = Math.max(0, 100 - elapsed / 1000 / 60 * 0.1);
    const charge = false;

    return {
      time: elapsed,

      x: roundTo(x, 2),
      y: roundTo(y, 2),
      z: roundTo(z, 2),

      gx: roundTo(gx, 2),
      gy: roundTo(gy, 2),
      gz: roundTo(gz, 2),

      roll: roundTo(roll, 1),
      pitch: roundTo(pitch, 1),
      yaw: roundTo(yaw, 1),

      total: roundTo(totalAcc, 2),

      temp: roundTo(temperature, 2),
      hum: roundTo(humidity, 2),

      bpm: roundTo(bpm, 1),
      spo2: roundTo(spo2, 1),

      lat: roundTo(latitude, 6),
      lng: roundTo(longitude, 6),

      bat: roundTo(battery, 2),
      chg: charge,

      fall,
      fall_status: fallStatus,
      fall_prob: roundTo(fallProb, 4).toString(),
    };
  };

  client.on("connect", () => {
    console.log("Connected to MQTT broker");
    console.log(`Publishing mock telemetry to ${topic}`);

    intervalID = setInterval(() => {
      const data = generateTelemetry();
      const payload = JSON.stringify(data);
      console.log(JSON.stringify(data))

      client.publish(topic, payload, (error) => {
        if (error) {
          console.error("Failed to publish telemetry:", error);
        }
      });
    }, interval);

    setTimeout(() => {
      if (intervalID) {
        clearInterval(intervalID);
      }

      isClosing = true;
      client.end();
    }, DURATION);
  });

  client.on("error", (error) => {
    console.error("MQTT error:", error);

    if (intervalID) {
      clearInterval(intervalID);
    }
  });

  client.on("end", () => {
    console.log("Disconnected from MQTT broker");
  });

  client.connect("mqtt://13.229.227.127:1884");
}

export function secondDevice() {
  const client = new Client();

  const topic = "telemetry/d5:8c:68:5d:5c:2f"

  const startTime = Date.now();
  let intervalID: number;
  let isClosing = false;

  const roundTo = (value: number, decimals: number) => {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  };

  const randomBetween = (min: number, max: number) =>
    Math.random() * (max - min) + min;

  const generateTelemetry = () => {
    const elapsed = Date.now() - startTime;

    const impactCycle = elapsed % 10000;
    const isImpact = impactCycle < 500 && elapsed >= 5000;

    let x, y, z;
    let gx, gy, gz;

    if (isImpact) {
      x = randomBetween(17, 19);
      y = randomBetween(4, 6);
      z = randomBetween(11, 13);

      gx = randomBetween(100, 180);
      gy = randomBetween(-150, -80);
      gz = randomBetween(50, 100);
    } else {
      x = randomBetween(-0.3, 0.3);
      y = randomBetween(-0.3, 0.3);
      z = randomBetween(9.0, 9.3);

      gx = randomBetween(-1.5, 1.5);
      gy = randomBetween(-1.5, 1.5);
      gz = randomBetween(-1.5, 1.5);
    }

    const totalAcc = Math.sqrt(x * x + y * y + z * z);

    const fall = totalAcc > 20.0;

    const fallStatus = fall ? "PRE-FALL" : "NORMAL";
    const fallProb = fall
      ? randomBetween(0.90, 0.99)
      : randomBetween(0.01, 0.10);

    const roll = isImpact
      ? randomBetween(35, 70)
      : randomBetween(-2, 2);

    const pitch = isImpact
      ? randomBetween(-60, -25)
      : randomBetween(-2, 2);

    const yaw = (232 + elapsed / 1000 * 2 + randomBetween(-1, 1)) % 360;

    const temperature = randomBetween(28, 32);
    const humidity = randomBetween(60, 75);

    const bpm = isImpact
      ? randomBetween(100, 125)
      : randomBetween(65, 90);

    const spo2 = randomBetween(96, 100);

    const latitude = -5.1477 + randomBetween(-0.0001, 0.0001);
    const longitude = 119.4327 + randomBetween(-0.0001, 0.0001);

    const battery = Math.max(0, 100 - elapsed / 1000 / 60 * 0.1);
    const charge = false;

    return {
      time: elapsed,

      x: roundTo(x, 2),
      y: roundTo(y, 2),
      z: roundTo(z, 2),

      gx: roundTo(gx, 2),
      gy: roundTo(gy, 2),
      gz: roundTo(gz, 2),

      roll: roundTo(roll, 1),
      pitch: roundTo(pitch, 1),
      yaw: roundTo(yaw, 1),

      total: roundTo(totalAcc, 2),

      temp: roundTo(temperature, 2),
      hum: roundTo(humidity, 2),

      bpm: roundTo(bpm, 1),
      spo2: roundTo(spo2, 1),

      lat: roundTo(latitude, 6),
      lng: roundTo(longitude, 6),

      bat: roundTo(battery, 2),
      chg: charge,

      fall,
      fall_status: fallStatus,
      fall_prob: roundTo(fallProb, 4).toString(),
    };
  };

  client.on("connect", () => {
    console.log("Connected to MQTT broker");
    console.log(`Publishing mock telemetry to ${topic}`);

    intervalID = setInterval(() => {
      const data = generateTelemetry();
      const payload = JSON.stringify(data);
      console.log(JSON.stringify(data))

      client.publish(topic, payload, (error) => {
        if (error) {
          console.error("Failed to publish telemetry:", error);
        }
      });
    }, interval);

    setTimeout(() => {
      if (intervalID) {
        clearInterval(intervalID);
      }

      isClosing = true;
      client.end();
    }, DURATION);
  });

  client.on("error", (error) => {
    console.error("MQTT error:", error);

    if (intervalID) {
      clearInterval(intervalID);
    }
  });

  client.on("end", () => {
    console.log("Disconnected from MQTT broker");
  });

  client.connect(
    // __ENV.MQTT_BROKER_ADDRESS || 
    "mqtt://13.229.227.127:1884"
  );
}

export function thirdDevice() {
  const client = new Client();

  const topic = "telemetry/64:00:01:8b:8e:8e"

  const startTime = Date.now();
  let intervalID: number;
  let isClosing = false;

  const roundTo = (value: number, decimals: number) => {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  };

  const randomBetween = (min: number, max: number) =>
    Math.random() * (max - min) + min;

  const generateTelemetry = () => {
    const elapsed = Date.now() - startTime;

    const impactCycle = elapsed % 10000;
    const isImpact = impactCycle < 500 && elapsed >= 5000;

    let x, y, z;
    let gx, gy, gz;

    if (isImpact) {
      x = randomBetween(17, 19);
      y = randomBetween(4, 6);
      z = randomBetween(11, 13);

      gx = randomBetween(100, 180);
      gy = randomBetween(-150, -80);
      gz = randomBetween(50, 100);
    } else {
      x = randomBetween(-0.3, 0.3);
      y = randomBetween(-0.3, 0.3);
      z = randomBetween(9.0, 9.3);

      gx = randomBetween(-1.5, 1.5);
      gy = randomBetween(-1.5, 1.5);
      gz = randomBetween(-1.5, 1.5);
    }

    const totalAcc = Math.sqrt(x * x + y * y + z * z);

    const fall = totalAcc > 20.0;

    const fallStatus = fall ? "PRE-FALL" : "NORMAL";
    const fallProb = fall
      ? randomBetween(0.90, 0.99)
      : randomBetween(0.01, 0.10);

    const roll = isImpact
      ? randomBetween(35, 70)
      : randomBetween(-2, 2);

    const pitch = isImpact
      ? randomBetween(-60, -25)
      : randomBetween(-2, 2);

    const yaw = (232 + elapsed / 1000 * 2 + randomBetween(-1, 1)) % 360;

    const temperature = randomBetween(28, 32);
    const humidity = randomBetween(60, 75);

    const bpm = isImpact
      ? randomBetween(100, 125)
      : randomBetween(65, 90);

    const spo2 = randomBetween(96, 100);

    const latitude = -5.1477 + randomBetween(-0.0001, 0.0001);
    const longitude = 119.4327 + randomBetween(-0.0001, 0.0001);

    const battery = Math.max(0, 100 - elapsed / 1000 / 60 * 0.1);
    const charge = false;

    return {
      time: elapsed,

      x: roundTo(x, 2),
      y: roundTo(y, 2),
      z: roundTo(z, 2),

      gx: roundTo(gx, 2),
      gy: roundTo(gy, 2),
      gz: roundTo(gz, 2),

      roll: roundTo(roll, 1),
      pitch: roundTo(pitch, 1),
      yaw: roundTo(yaw, 1),

      total: roundTo(totalAcc, 2),

      temp: roundTo(temperature, 2),
      hum: roundTo(humidity, 2),

      bpm: roundTo(bpm, 1),
      spo2: roundTo(spo2, 1),

      lat: roundTo(latitude, 6),
      lng: roundTo(longitude, 6),

      bat: roundTo(battery, 2),
      chg: charge,

      fall,
      fall_status: fallStatus,
      fall_prob: roundTo(fallProb, 4).toString(),
    };
  };

  client.on("connect", () => {
    console.log("Connected to MQTT broker");
    console.log(`Publishing mock telemetry to ${topic}`);

    intervalID = setInterval(() => {
      const data = generateTelemetry();
      const payload = JSON.stringify(data);
      console.log(JSON.stringify(data))

      client.publish(topic, payload, (error) => {
        if (error) {
          console.error("Failed to publish telemetry:", error);
        }
      });
    }, interval);

    setTimeout(() => {
      if (intervalID) {
        clearInterval(intervalID);
      }

      isClosing = true;
      client.end();
    }, DURATION);
  });

  client.on("error", (error) => {
    console.error("MQTT error:", error);

    if (intervalID) {
      clearInterval(intervalID);
    }
  });

  client.on("end", () => {
    console.log("Disconnected from MQTT broker");
  });


  client.connect(
    // __ENV.MQTT_BROKER_ADDRESS || 
    "mqtt://13.229.227.127:1884"
  );
}

export function fourthDevice() {
  const client = new Client();

  const topic = "telemetry/9c:be:eb:a9:f1:d0"
  const startTime = Date.now();
  let intervalID: number;
  let isClosing = false;

  const roundTo = (value: number, decimals: number) => {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  };

  const randomBetween = (min: number, max: number) =>
    Math.random() * (max - min) + min;

  const generateTelemetry = () => {
    const elapsed = Date.now() - startTime;

    const impactCycle = elapsed % 10000;
    const isImpact = impactCycle < 500 && elapsed >= 5000;

    let x, y, z;
    let gx, gy, gz;

    if (isImpact) {
      x = randomBetween(17, 19);
      y = randomBetween(4, 6);
      z = randomBetween(11, 13);

      gx = randomBetween(100, 180);
      gy = randomBetween(-150, -80);
      gz = randomBetween(50, 100);
    } else {
      x = randomBetween(-0.3, 0.3);
      y = randomBetween(-0.3, 0.3);
      z = randomBetween(9.0, 9.3);

      gx = randomBetween(-1.5, 1.5);
      gy = randomBetween(-1.5, 1.5);
      gz = randomBetween(-1.5, 1.5);
    }

    const totalAcc = Math.sqrt(x * x + y * y + z * z);

    const fall = totalAcc > 20.0;

    const fallStatus = fall ? "PRE-FALL" : "NORMAL";
    const fallProb = fall
      ? randomBetween(0.90, 0.99)
      : randomBetween(0.01, 0.10);

    const roll = isImpact
      ? randomBetween(35, 70)
      : randomBetween(-2, 2);

    const pitch = isImpact
      ? randomBetween(-60, -25)
      : randomBetween(-2, 2);

    const yaw = (232 + elapsed / 1000 * 2 + randomBetween(-1, 1)) % 360;

    const temperature = randomBetween(28, 32);
    const humidity = randomBetween(60, 75);

    const bpm = isImpact
      ? randomBetween(100, 125)
      : randomBetween(65, 90);

    const spo2 = randomBetween(96, 100);

    const latitude = -5.1477 + randomBetween(-0.0001, 0.0001);
    const longitude = 119.4327 + randomBetween(-0.0001, 0.0001);

    const battery = Math.max(0, 100 - elapsed / 1000 / 60 * 0.1);
    const charge = false;

    return {
      time: elapsed,

      x: roundTo(x, 2),
      y: roundTo(y, 2),
      z: roundTo(z, 2),

      gx: roundTo(gx, 2),
      gy: roundTo(gy, 2),
      gz: roundTo(gz, 2),

      roll: roundTo(roll, 1),
      pitch: roundTo(pitch, 1),
      yaw: roundTo(yaw, 1),

      total: roundTo(totalAcc, 2),

      temp: roundTo(temperature, 2),
      hum: roundTo(humidity, 2),

      bpm: roundTo(bpm, 1),
      spo2: roundTo(spo2, 1),

      lat: roundTo(latitude, 6),
      lng: roundTo(longitude, 6),

      bat: roundTo(battery, 2),
      chg: charge,

      fall,
      fall_status: fallStatus,
      fall_prob: roundTo(fallProb, 4).toString(),
    };
  };

  client.on("connect", () => {
    console.log("Connected to MQTT broker");
    console.log(`Publishing mock telemetry to ${topic}`);

    intervalID = setInterval(() => {
      const data = generateTelemetry();
      const payload = JSON.stringify(data);
      console.log(JSON.stringify(data))

      client.publish(topic, payload, (error) => {
        if (error) {
          console.error("Failed to publish telemetry:", error);
        }
      });
    }, interval);

    setTimeout(() => {
      if (intervalID) {
        clearInterval(intervalID);
      }

      isClosing = true;
      client.end();
    }, DURATION);
  });

  client.on("error", (error) => {
    console.error("MQTT error:", error);

    if (intervalID) {
      clearInterval(intervalID);
    }
  });

  client.on("end", () => {
    console.log("Disconnected from MQTT broker");
  });

  client.connect(
    // __ENV.MQTT_BROKER_ADDRESS || 
    "mqtt://13.229.227.127:1884"
  );
}

export function fifthDevice() {
  const client = new Client();

  const topic = "telemetry/68:fe:71:0c:b4:48"
  const startTime = Date.now();
  let intervalID: number;
  let isClosing = false;

  const roundTo = (value: number, decimals: number) => {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  };

  const randomBetween = (min: number, max: number) =>
    Math.random() * (max - min) + min;

  const generateTelemetry = () => {
    const elapsed = Date.now() - startTime;

    const impactCycle = elapsed % 10000;
    const isImpact = impactCycle < 500 && elapsed >= 5000;

    let x, y, z;
    let gx, gy, gz;

    if (isImpact) {
      x = randomBetween(17, 19);
      y = randomBetween(4, 6);
      z = randomBetween(11, 13);

      gx = randomBetween(100, 180);
      gy = randomBetween(-150, -80);
      gz = randomBetween(50, 100);
    } else {
      x = randomBetween(-0.3, 0.3);
      y = randomBetween(-0.3, 0.3);
      z = randomBetween(9.0, 9.3);

      gx = randomBetween(-1.5, 1.5);
      gy = randomBetween(-1.5, 1.5);
      gz = randomBetween(-1.5, 1.5);
    }

    const totalAcc = Math.sqrt(x * x + y * y + z * z);

    const fall = totalAcc > 20.0;

    const fallStatus = fall ? "PRE-FALL" : "NORMAL";
    const fallProb = fall
      ? randomBetween(0.90, 0.99)
      : randomBetween(0.01, 0.10);

    const roll = isImpact
      ? randomBetween(35, 70)
      : randomBetween(-2, 2);

    const pitch = isImpact
      ? randomBetween(-60, -25)
      : randomBetween(-2, 2);

    const yaw = (232 + elapsed / 1000 * 2 + randomBetween(-1, 1)) % 360;

    const temperature = randomBetween(28, 32);
    const humidity = randomBetween(60, 75);

    const bpm = isImpact
      ? randomBetween(100, 125)
      : randomBetween(65, 90);

    const spo2 = randomBetween(96, 100);

    const latitude = -5.1477 + randomBetween(-0.0001, 0.0001);
    const longitude = 119.4327 + randomBetween(-0.0001, 0.0001);

    const battery = Math.max(0, 100 - elapsed / 1000 / 60 * 0.1);
    const charge = false;

    return {
      time: elapsed,

      x: roundTo(x, 2),
      y: roundTo(y, 2),
      z: roundTo(z, 2),

      gx: roundTo(gx, 2),
      gy: roundTo(gy, 2),
      gz: roundTo(gz, 2),

      roll: roundTo(roll, 1),
      pitch: roundTo(pitch, 1),
      yaw: roundTo(yaw, 1),

      total: roundTo(totalAcc, 2),

      temp: roundTo(temperature, 2),
      hum: roundTo(humidity, 2),

      bpm: roundTo(bpm, 1),
      spo2: roundTo(spo2, 1),

      lat: roundTo(latitude, 6),
      lng: roundTo(longitude, 6),

      bat: roundTo(battery, 2),
      chg: charge,

      fall,
      fall_status: fallStatus,
      fall_prob: roundTo(fallProb, 4).toString(),
    };
  };

  client.on("connect", () => {
    console.log("Connected to MQTT broker");
    console.log(`Publishing mock telemetry to ${topic}`);

    intervalID = setInterval(() => {
      const data = generateTelemetry();
      const payload = JSON.stringify(data);
      console.log(JSON.stringify(data))

      client.publish(topic, payload, (error) => {
        if (error) {
          console.error("Failed to publish telemetry:", error);
        }
      });
    }, interval);

    setTimeout(() => {
      if (intervalID) {
        clearInterval(intervalID);
      }

      isClosing = true;
      client.end();
    }, DURATION);
  });

  client.on("error", (error) => {
    console.error("MQTT error:", error);

    if (intervalID) {
      clearInterval(intervalID);
    }
  });

  client.on("end", () => {
    console.log("Disconnected from MQTT broker");
  });


  client.connect(
    // __ENV.MQTT_BROKER_ADDRESS || 
    "mqtt://13.229.227.127:1884"
  );
}

export function sixthDevice() {
  const client = new Client();

  const topic = "telemetry/68:ee:8f:4d:8c:bc"

  const startTime = Date.now();
  let intervalID: number;
  let isClosing = false;

  const roundTo = (value: number, decimals: number) => {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  };

  const randomBetween = (min: number, max: number) =>
    Math.random() * (max - min) + min;

  const generateTelemetry = () => {
    const elapsed = Date.now() - startTime;

    const impactCycle = elapsed % 10000;
    const isImpact = impactCycle < 500 && elapsed >= 5000;

    let x, y, z;
    let gx, gy, gz;

    if (isImpact) {
      x = randomBetween(17, 19);
      y = randomBetween(4, 6);
      z = randomBetween(11, 13);

      gx = randomBetween(100, 180);
      gy = randomBetween(-150, -80);
      gz = randomBetween(50, 100);
    } else {
      x = randomBetween(-0.3, 0.3);
      y = randomBetween(-0.3, 0.3);
      z = randomBetween(9.0, 9.3);

      gx = randomBetween(-1.5, 1.5);
      gy = randomBetween(-1.5, 1.5);
      gz = randomBetween(-1.5, 1.5);
    }

    const totalAcc = Math.sqrt(x * x + y * y + z * z);

    const fall = totalAcc > 20.0;

    const fallStatus = fall ? "PRE-FALL" : "NORMAL";
    const fallProb = fall
      ? randomBetween(0.90, 0.99)
      : randomBetween(0.01, 0.10);

    const roll = isImpact
      ? randomBetween(35, 70)
      : randomBetween(-2, 2);

    const pitch = isImpact
      ? randomBetween(-60, -25)
      : randomBetween(-2, 2);

    const yaw = (232 + elapsed / 1000 * 2 + randomBetween(-1, 1)) % 360;

    const temperature = randomBetween(28, 32);
    const humidity = randomBetween(60, 75);

    const bpm = isImpact
      ? randomBetween(100, 125)
      : randomBetween(65, 90);

    const spo2 = randomBetween(96, 100);

    const latitude = -5.1477 + randomBetween(-0.0001, 0.0001);
    const longitude = 119.4327 + randomBetween(-0.0001, 0.0001);

    const battery = Math.max(0, 100 - elapsed / 1000 / 60 * 0.1);
    const charge = false;

    return {
      time: elapsed,

      x: roundTo(x, 2),
      y: roundTo(y, 2),
      z: roundTo(z, 2),

      gx: roundTo(gx, 2),
      gy: roundTo(gy, 2),
      gz: roundTo(gz, 2),

      roll: roundTo(roll, 1),
      pitch: roundTo(pitch, 1),
      yaw: roundTo(yaw, 1),

      total: roundTo(totalAcc, 2),

      temp: roundTo(temperature, 2),
      hum: roundTo(humidity, 2),

      bpm: roundTo(bpm, 1),
      spo2: roundTo(spo2, 1),

      lat: roundTo(latitude, 6),
      lng: roundTo(longitude, 6),

      bat: roundTo(battery, 2),
      chg: charge,

      fall,
      fall_status: fallStatus,
      fall_prob: roundTo(fallProb, 4).toString(),
    };
  };

  client.on("connect", () => {
    console.log("Connected to MQTT broker");
    console.log(`Publishing mock telemetry to ${topic}`);

    intervalID = setInterval(() => {
      const data = generateTelemetry();
      const payload = JSON.stringify(data);
      console.log(JSON.stringify(data))

      client.publish(topic, payload, (error) => {
        if (error) {
          console.error("Failed to publish telemetry:", error);
        }
      });
    }, interval);

    setTimeout(() => {
      if (intervalID) {
        clearInterval(intervalID);
      }

      isClosing = true;
      client.end();
    }, DURATION);
  });

  client.on("error", (error) => {
    console.error("MQTT error:", error);

    if (intervalID) {
      clearInterval(intervalID);
    }
  });

  client.on("end", () => {
    console.log("Disconnected from MQTT broker");
  });

  client.connect(
    // __ENV.MQTT_BROKER_ADDRESS || 
    "mqtt://13.229.227.127:1884"
  );
}