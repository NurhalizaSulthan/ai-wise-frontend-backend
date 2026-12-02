package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type HyperTelemetry struct {
	InternalID int       `json:"internal_id,omitempty" gorm:"column:internal_id;primaryKey;autoIncrement"`
	PublicID   uuid.UUID `json:"public_id,omitempty" gorm:"column:public_id;default:gen_random_uuid()"`
	DeviceID   int       `json:"device_id,omitempty" gorm:"column:device_id"`

	Time int `json:"time" gorm:"column:time"`

	AccX float64 `json:"x" gorm:"column:x"`
	AccY float64 `json:"y" gorm:"column:y"`
	AccZ float64 `json:"z" gorm:"column:z"`

	GyroX float64 `json:"gx" gorm:"column:gx"`
	GyroY float64 `json:"gy" gorm:"column:gy"`
	GyroZ float64 `json:"gz" gorm:"column:gz"`

	Roll  float64 `json:"roll" gorm:"column:roll"`
	Pitch float64 `json:"pitch" gorm:"column:pitch"`
	Yaw   float64 `json:"yaw" gorm:"column:yaw"`

	Total float64 `json:"total" gorm:"column:total"`

	Temperature float64 `json:"temp" gorm:"column:temp"`
	Humidity    float64 `json:"hum" gorm:"column:hum"`

	BPM  float64 `json:"bpm" gorm:"column:bpm"`
	SPO2 float64 `json:"spo2" gorm:"column:spo2"`

	Latitude  float64 `json:"lat" gorm:"column:lat"`
	Longitude float64 `json:"lng" gorm:"column:lng"`

	Battery float64 `json:"bat" gorm:"column:bat"`
	Charge  bool    `json:"chg" gorm:"column:chg"`

	Fall       bool   `json:"fall" gorm:"column:fall"`
	FallStatus string `json:"fall_status" gorm:"column:fall_status"`
	FallProb   string `json:"fall_prob" gorm:"column:fall_prob"`

	CreatedAt time.Time      `gorm:"column:created_at"`
	UpdatedAt time.Time      `gorm:"column:updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"column:deleted_at"`
}

func (t *HyperTelemetry) TableName() string {
	return "hyper_telemetries"
}
