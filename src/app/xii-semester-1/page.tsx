import SmoothScroll from "@/components/smooth-scroll";
import { XiiSemester1View } from "@/components/xii-semester-1/xii-semester-1-view";

export const dynamic = "force-dynamic";

export default function XiiSemester1Page() {
  return (
    <SmoothScroll>
      <XiiSemester1View />
    </SmoothScroll>
  );
}
