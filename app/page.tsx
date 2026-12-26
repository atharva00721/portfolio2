import Portfolio from "./Portfolio";
import YaanRiderCount from "@/components/YaanRiderCount";

export const revalidate = 600;

export default function Page() {
  return <Portfolio riderMetric={<YaanRiderCount />} />;
}
