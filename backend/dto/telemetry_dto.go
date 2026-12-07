package dto

import (
	"time"

	"github.com/google/uuid"
)

type HyperTelemetryBase struct {
	AccX float64 `json:"acc_x"`
	AccY float64 `json:"acc_y"`
	AccZ float64 `json:"acc_z"`

	GyroX float64 `json:"gyro_x"`
	GyroY float64 `json:"gyro_y"`
	GyroZ float64 `json:"gyro_z"`

	Roll  float64 `json:"roll"`
	Pitch float64 `json:"pitch"`
	Yaw   float64 `json:"yaw"`

	Total float64 `json:"total"`

	Temperature float64 `json:"temp"`
	Humidity    float64 `json:"hum"`

	BPM  float64 `json:"bpm"`
	SPO2 float64 `json:"spo2"`

	Latitude  float64 `json:"lat"`
	Longitude float64 `json:"lng"`

	Battery float64 `json:"bat"`
	Charge  bool    `json:"chg"`

	Fall       bool   `json:"fall"`
	FallStatus string `json:"fall_status"`
	FallProb   string `json:"fall_prob"`
}

type HyperTelemetrySensor struct {
	Device string  `json:"device"`
	AccX   float64 `json:"x"`
	AccY   float64 `json:"y"`
	AccZ   float64 `json:"z"`

	GyroX float64 `json:"gx"`
	GyroY float64 `json:"gy"`
	GyroZ float64 `json:"gz"`

	Roll  float64 `json:"roll"`
	Pitch float64 `json:"pitch"`
	Yaw   float64 `json:"yaw"`

	Total float64 `json:"total"`

	Temperature float64 `json:"temp"`
	Humidity    float64 `json:"hum"`

	BPM  float64 `json:"bpm"`
	SPO2 float64 `json:"spo2"`

	Latitude  float64 `json:"lat"`
	Longitude float64 `json:"lng"`

	Battery float64 `json:"bat"`
	Charge  bool    `json:"chg"`

	Fall       bool   `json:"fall"`
	FallStatus string `json:"fall_status"`
	FallProb   string `json:"fall_prob"`
}

type TelemetryDTO struct {
	HyperTelemetryBase
	PublicID uuid.UUID `json:"public_id"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
