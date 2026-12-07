import { init, registerMap, use } from "echarts/core";
import { GeoComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

use([GeoComponent, CanvasRenderer]);

const chart = init(document.querySelector("#main"));
chart.showLoading("default", { text: "Harita yükleniyor…" });

try {
  const response = await fetch(`${import.meta.env.BASE_URL}data/maps/turkey.geojson`);
  if (!response.ok) throw new Error(`GeoJSON HTTP ${response.status}`);
  registerMap("turkey", await response.json());

  chart.setOption({
    geo: {
      map: "turkey",
      nameProperty: "shapeName",
      roam: true,
      aspectScale: Math.cos((39 * Math.PI) / 180),
      itemStyle: { areaColor: "#e7e8ea", borderColor: "#a3a9b0" },
      emphasis: { label: { show: true } },
    },
  });
  chart.hideLoading();
} catch (error) {
  chart.showLoading("default", { text: "Harita yüklenemedi.", showSpinner: false });
  console.error(error);
}

window.addEventListener("resize", () => chart.resize());
