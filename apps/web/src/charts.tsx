// Chart.js is large and only needed on a few screens, so App loads this module
// on demand instead of shipping it with the first page.
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler, Tooltip, Legend);

export { Bar, Line } from "react-chartjs-2";
