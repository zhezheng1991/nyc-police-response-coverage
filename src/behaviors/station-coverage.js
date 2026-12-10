export const behavior = {
  label: "NYPD station coverage",
  mounts: ["coverage-controls"],
  interactions: [{
    id: "nypd-station-click",
    trigger: { type: "feature-click", layerId: "1a25f4d5c21-layer-2" },
    actionId: "generate-station-coverage"
  }],
  config: {
    layerId: "1a25f4d5c21-layer-2",
    minutes: 10
  }
};

export default async function install(app) {
  const stationLayer = app.layers[app.config.layerId];
  app.assert(stationLayer, "The NYPD Police Stations layer is unavailable.");
  await stationLayer.load();

  const panel = app.getMount("coverage-controls");
  const [serviceArea, networkService, ServiceAreaParameters, FeatureSet, Graphic, Portal] = await Promise.all([
    app.import("esri/rest/serviceArea"),
    app.import("esri/rest/networkService"),
    app.import("esri/rest/support/ServiceAreaParameters"),
    app.import("esri/rest/support/FeatureSet"),
    app.import("esri/Graphic"),
    app.import("esri/portal/Portal")
  ]);

  const coverage = await app.createResultLayer({
    id: "nypd-10-minute-coverage",
    title: "10-minute driving service area",
    geometryType: "polygon",
    fields: [
      { name: "station_name", type: "string" },
      { name: "minutes", type: "integer" }
    ],
    renderer: {
      type: "simple",
      symbol: {
        type: "simple-fill",
        color: [37, 99, 235, 0.22],
        outline: { color: [30, 64, 175, 0.95], width: 2 }
      }
    },
    popupTemplate: {
      title: "10-minute driving service area",
      content: "{station_name} — {minutes} minutes"
    }
  });

  const heading = document.createElement("p");
  heading.textContent = "Find an NYPD station by name or precinct, or select a station on the map.";
  const search = document.createElement("calcite-input-text");
  search.placeholder = "Search station or precinct";
  search.clearable = true;
  search.style.width = "100%";
  const button = document.createElement("calcite-button");
  button.textContent = "Search stations";
  button.width = "full";
  button.style.marginTop = "0.5rem";
  const results = document.createElement("calcite-list");
  results.style.marginTop = "0.75rem";
  const status = document.createElement("calcite-notice");
  status.open = true;
  status.kind = "info";
  status.style.marginTop = "0.75rem";
  const statusText = document.createElement("div");
  statusText.slot = "message";
  statusText.textContent = "No coverage area selected.";
  status.append(statusText);
  panel.replaceChildren(heading, search, button, results, status);

  const portal = new Portal(app.portalUrl ? { url: app.portalUrl } : {});
  await portal.load();
  const serviceAreaUrl = portal.helperServices?.serviceArea?.url;
  app.assert(serviceAreaUrl, "This portal does not advertise a service-area helper service.");
  let drivingTime;
  let requestId = 0;

  const setStatus = (message, kind = "info") => {
    status.kind = kind;
    statusText.textContent = message;
  };

  const chooseDrivingTime = async () => {
    if (!drivingTime) {
      const description = await networkService.fetchServiceDescription(serviceAreaUrl);
      drivingTime = (description.supportedTravelModes ?? []).find((mode) =>
        mode.type === "automobile" && mode.impedanceAttributeName === mode.timeAttributeName
      );
      app.assert(drivingTime, "This service-area service offers no time-based driving mode.");
    }
    return drivingTime;
  };

  const stationLabel = (attributes) => {
    const name = attributes.FACILITY_NAME || "NYPD station";
    const precinct = attributes.POLICE_PREC ? ` — Precinct ${attributes.POLICE_PREC}` : "";
    return `${name}${precinct}`;
  };

  const generateCoverage = async (feature) => {
    const current = ++requestId;
    const attributes = feature.attributes || {};
    const label = stationLabel(attributes);
    setStatus(`Generating a ${app.config.minutes}-minute driving service area for ${label}…`);
    try {
      const result = await serviceArea.solve(serviceAreaUrl, new ServiceAreaParameters({
        facilities: new FeatureSet({ features: [new Graphic({ geometry: feature.geometry })] }),
        travelMode: await chooseDrivingTime(),
        defaultBreaks: [app.config.minutes],
        outSpatialReference: app.view.spatialReference,
        trimOuterPolygon: true
      }));
      if (current !== requestId) return;
      const polygons = result.serviceAreaPolygons?.features ?? [];
      await coverage.replaceFeatures(polygons.map((polygon) => ({
        geometry: polygon.geometry,
        attributes: { station_name: label, minutes: app.config.minutes }
      })));
      setStatus(`${app.config.minutes}-minute driving service area generated for ${label}.`, "success");
    } catch (error) {
      if (current !== requestId) return;
      await coverage.clear();
      setStatus(`Could not generate coverage: ${error.message || "service-area request failed"}.`, "danger");
      throw error;
    }
  };

  const selectSearchResult = async (feature) => {
    results.replaceChildren();
    await app.view.goTo({ target: feature.geometry, scale: 14000 });
    await generateCoverage(feature);
  };

  const runSearch = async () => {
    const term = String(search.value || "").trim();
    results.replaceChildren();
    if (!term) {
      setStatus("Enter a station name or precinct number to search.", "warning");
      return;
    }
    setStatus("Searching NYPD stations…");
    const safe = term.replace(/'/g, "''");
    const query = stationLayer.createQuery();
    query.where = `UPPER(FACILITY_NAME) LIKE '%${safe.toUpperCase()}%' OR CAST(POLICE_PREC AS VARCHAR(12)) LIKE '%${safe}%'`;
    query.outFields = ["OBJECTID", "FACILITY_NAME", "POLICE_PREC", "BOROUGH", "FACILITY_ADDRESS"];
    query.returnGeometry = true;
    query.orderByFields = ["POLICE_PREC ASC"];
    query.num = 10;
    try {
      const response = await stationLayer.queryFeatures(query);
      if (!response.features.length) {
        setStatus("No matching NYPD station was found.", "warning");
        return;
      }
      setStatus(`Choose one of ${response.features.length} matching station${response.features.length === 1 ? "" : "s"}.`);
      response.features.forEach((feature) => {
        const item = document.createElement("calcite-list-item");
        item.label = stationLabel(feature.attributes);
        item.description = [feature.attributes.BOROUGH, feature.attributes.FACILITY_ADDRESS].filter(Boolean).join(" · ");
        item.addEventListener("click", () => { void selectSearchResult(feature); });
        results.append(item);
      });
      if (response.features.length === 1) await selectSearchResult(response.features[0]);
    } catch (error) {
      setStatus(`Search failed: ${error.message || "query failed"}.`, "danger");
      throw error;
    }
  };

  const onSearch = () => { void runSearch(); };
  const onKey = (event) => { if (event.key === "Enter") void runSearch(); };
  button.addEventListener("click", onSearch);
  search.addEventListener("keydown", onKey);
  app.actions.register("generate-station-coverage", async ({ graphic }) => {
    const query = stationLayer.createQuery();
    query.objectIds = [graphic.getObjectId()];
    query.outFields = ["OBJECTID", "FACILITY_NAME", "POLICE_PREC", "BOROUGH", "FACILITY_ADDRESS"];
    query.returnGeometry = true;
    const response = await stationLayer.queryFeatures(query);
    const feature = response.features[0];
    if (feature) await generateCoverage(feature);
  });
  app.onCleanup(() => {
    button.removeEventListener("click", onSearch);
    search.removeEventListener("keydown", onKey);
    panel.replaceChildren();
  });
}
