package mappers

import (
	"github.com/NurhalizaSulthan/ai-wise-frontend-backend/backend/dto"
	"github.com/NurhalizaSulthan/ai-wise-frontend-backend/backend/model"
)

func ToTelemetryDTO(model *model.HyperTelemetry) *dto.TelemetryDTO {
	if model == nil {
		return nil
	}
	return &dto.TelemetryDTO{
		PublicID:           model.PublicID,
		CreatedAt:          model.CreatedAt,
		UpdatedAt:          model.UpdatedAt,
		HyperTelemetryBase: *Map(model, FromModelToBase),
	}
}

func FromModelToBase(modelObjet *model.HyperTelemetry) *dto.HyperTelemetryBase {
	return &dto.HyperTelemetryBase{
		AccX: modelObjet.AccX,
		AccY: modelObjet.AccY,
		AccZ: modelObjet.AccZ,

		GyroX: modelObjet.GyroX,
		GyroY: modelObjet.GyroY,
		GyroZ: modelObjet.GyroZ,

		Roll:  modelObjet.Roll,
		Pitch: modelObjet.Pitch,
		Yaw:   modelObjet.Yaw,

		Total: modelObjet.Total,

		Temperature: modelObjet.Temperature,
		Humidity:    modelObjet.Humidity,

		BPM:  modelObjet.BPM,
		SPO2: modelObjet.SPO2,

		Latitude:  modelObjet.Latitude,
		Longitude: modelObjet.Longitude,

		Battery: modelObjet.Battery,
		Charge:  modelObjet.Charge,

		Fall:       modelObjet.Fall,
		FallStatus: modelObjet.FallStatus,
		FallProb:   modelObjet.FallProb,
	}
}

func FromSensorToBase(sensor *dto.HyperTelemetrySensor) *dto.HyperTelemetryBase {
	return &dto.HyperTelemetryBase{
		AccX: sensor.AccX,
		AccY: sensor.AccY,
		AccZ: sensor.AccZ,

		GyroX: sensor.GyroX,
		GyroY: sensor.GyroY,
		GyroZ: sensor.GyroZ,

		Roll:  sensor.Roll,
		Pitch: sensor.Pitch,
		Yaw:   sensor.Yaw,

		Total: sensor.Total,

		Temperature: sensor.Temperature,
		Humidity:    sensor.Humidity,

		BPM:  sensor.BPM,
		SPO2: sensor.SPO2,

		Latitude:  sensor.Latitude,
		Longitude: sensor.Longitude,

		Battery: sensor.Battery,
		Charge:  sensor.Charge,

		Fall:       sensor.Fall,
		FallStatus: sensor.FallStatus,
		FallProb:   sensor.FallProb,
	}
}

func ToTelemetryModel(base *dto.HyperTelemetryBase) *model.HyperTelemetry {
	return &model.HyperTelemetry{
		AccX: base.AccX,
		AccY: base.AccY,
		AccZ: base.AccZ,

		GyroX: base.GyroX,
		GyroY: base.GyroY,
		GyroZ: base.GyroZ,

		Roll:  base.Roll,
		Pitch: base.Pitch,
		Yaw:   base.Yaw,

		Total: base.Total,

		Temperature: base.Temperature,
		Humidity:    base.Humidity,

		BPM:  base.BPM,
		SPO2: base.SPO2,

		Latitude:  base.Latitude,
		Longitude: base.Longitude,

		Battery: base.Battery,
		Charge:  base.Charge,

		Fall:       base.Fall,
		FallStatus: base.FallStatus,
		FallProb:   base.FallProb,
	}
}
