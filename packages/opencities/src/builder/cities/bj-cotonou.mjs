import { overturePieces } from "../overture.mjs";
import { unmapped } from "../rio.mjs";

// Cotonou lies on a strip of sand between the ocean and Lake Nokoué, only a few meters above the sea, so the world's heights show noise and roofs here, not hills.
// Overture's outlines fill in houses that the map lacks. They have no heights, so each gets the usual one for its size.
export default {
  box: [6.29, 2.33, 6.44, 2.53], bare: true, flat: true, outlines: overturePieces, houses: unmapped,
  source: { name: "Overture Maps Foundation, from Microsoft Global ML Building Footprints and Google Open Buildings", license: "ODbL-1.0 (Microsoft); CC BY 4.0, also offered under ODbL-1.0 (Google)", url: "https://docs.overturemaps.org/attribution/", used: "Houses that OpenStreetMap doesn't have" },
};
