package mappers

import (
	"github.com/NurhalizaSulthan/ai-wise-frontend-backend/backend/dto"
	"github.com/NurhalizaSulthan/ai-wise-frontend-backend/backend/model"
)

func ToTelemetryBase(model *model.HyperTelemetry) *dto.TelemetryBase {
	return &dto.TelemetryBase{
		PublicID: model.PublicID,

		AccX: model.AccX,
		AccY: model.AccY,
		AccZ: model.AccZ,

		GyroX: model.GyroX,
		GyroY: model.GyroY,
		GyroZ: model.GyroZ,

		Roll:  model.Roll,
		Pitch: model.Pitch,
		Yaw:   model.Yaw,

		Total: model.Total,

		Temperature: model.Temperature,
		Humidity:    model.Humidity,

		BPM:  model.BPM,
		SPO2: model.SPO2,

		Latitude:  model.Latitude,
		Longitude: model.Longitude,

		Battery: model.Battery,
		Charge:  model.Charge,

		Fall:       model.Fall,
		FallStatus: model.FallStatus,
		FallProb:   model.FallProb,

		CreatedAt: model.CreatedAt,
		UpdatedAt: model.UpdatedAt,
	}
}

func ToTelemetryModel(dto *dto.TelemetryCreate) *model.HyperTelemetry {
	return &model.HyperTelemetry{
		AccX: dto.AccX,
		AccY: dto.AccY,
		AccZ: dto.AccZ,

		GyroX: dto.GyroX,
		GyroY: dto.GyroY,
		GyroZ: dto.GyroZ,

		Roll:  dto.Roll,
		Pitch: dto.Pitch,
		Yaw:   dto.Yaw,

		Total: dto.Total,

		Temperature: dto.Temperature,
		Humidity:    dto.Humidity,

		BPM:  dto.BPM,
		SPO2: dto.SPO2,

		Latitude:  dto.Latitude,
		Longitude: dto.Longitude,

		Battery: dto.Battery,
		Charge:  dto.Charge,

		Fall:       dto.Fall,
		FallStatus: dto.FallStatus,
		FallProb:   dto.FallProb,
	}
}
