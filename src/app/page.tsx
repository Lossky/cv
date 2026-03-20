import { Metadata } from "next";
import { TarotApp } from "../components/tarot-app";

export const metadata: Metadata = {
  title: "四季塔罗解读程序",
  description: "支持记录人物档案、重复为同一人做塔罗解读，并重点提供四季塔罗分析。",
};

export default function Page() {
  return <TarotApp />;
}
