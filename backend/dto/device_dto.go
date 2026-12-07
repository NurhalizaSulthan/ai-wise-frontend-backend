package dto

import (
	"time"

	"github.com/NurhalizaSulthan/ai-wise-frontend-backend/backend/enum"
	"github.com/google/uuid"
)

type DeviceBase struct {
	PublicID   uuid.UUID         `json:"public_id"`
	PekerjaID  *int              `json:"pekerja_id"`
	Nama       string            `json:"nama"`
	MacAddress string            `json:"mac_address"`
	Status     enum.DeviceStatus `json:"status"`
	// ListAlert []AlertBase `json:"daftar_alert"`
	Telemetry []HyperTelemetryBase `json:"telemetry,omitempty"`
	CreatedAt time.Time            `json:"created_at"`
	UpdatedAt time.Time            `json:"updated_at"`
}
type DeviceCreate struct {
	// PekerjaPublicID uuid.UUID `json:"pekerja_public_id"`
	Nama       string `json:"nama"`
	MacAddress string `json:"mac_address"`
}

type DeviceUpdate struct {
	PublicID   uuid.UUID          `json:"public_id"`
	Nama       *string            `json:"nama"`
	MacAddress *string            `json:"mac_address"`
	Status     *enum.DeviceStatus `json:"status"`
}
