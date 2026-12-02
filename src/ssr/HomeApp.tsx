import App from "../App";
import { Stats } from "../components/Stats";
import { Services } from "../components/Services";
import { Work } from "../components/Work";
import { Stack } from "../components/Sections";
import { Journey } from "../components/Journey";
import { Proof } from "../components/Proof";

/** Build-only imports: the client receives complete HTML, not these eager modules. */
export default function HomeApp() {
  return <App islands={{
    stats: <Stats />,
    work: <Work />,
    services: <Services />,
    proof: <Proof />,
    stack: <Stack />,
    journey: <Journey />,
  }} />;
}
