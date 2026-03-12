import type { NextApiRequest, NextApiResponse } from "next";
import { getWeatherByCity, getWeatherByCoords } from "@/models/openmeteo.server";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const city = String(req.query.city ?? "").trim();
  const lat = req.query.lat;
  const lon = req.query.lon;

  try {
    if (city) {
      const data = await getWeatherByCity(city);
      return res.status(200).json(data);
    }

    if (lat !== undefined && lon !== undefined) {
      const latNum = Number(Array.isArray(lat) ? lat[0] : lat);
      const lonNum = Number(Array.isArray(lon) ? lon[0] : lon);

      if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
        return res.status(400).json({ error: "Invalid lat/lon" });
      }

      const data = await getWeatherByCoords(latNum, lonNum);
      return res.status(200).json(data);
    }

    return res.status(400).json({ error: "Missing city or lat/lon" });
  } catch (e: unknown) {
    const err = e as { message?: string; status?: number };
    const status = err.status ?? 500;

    if (err.message === "CITY_NOT_FOUND") {
      return res.status(404).json({ error: "Không tìm thấy thành phố này." });
    }

    return res
      .status(status)
      .json({ error: "Có lỗi khi tải dữ liệu thời tiết. Vui lòng thử lại." });
  }
}

