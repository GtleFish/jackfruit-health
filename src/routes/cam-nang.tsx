import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "../components/PageHeader";

export const Route = createFileRoute("/cam-nang")({
  head: () => ({ meta: [{ title: "Cẩm nang — Quản lý Sâu bệnh Mít" }] }),
  component: Guide,
});

type Disease = {
  name: string;
  scientific: string;
  color: string;
  description: string;
  cause: string;
  symptoms: string[];
  treatment: string[];
};

const diseases: Disease[] = [
  {
    name: "Thối trái",
    scientific: "Rhizopus rot",
    color: "#D05538",
    description: "Bệnh thối trái do nấm Rhizopus gây ra, phát triển mạnh trong điều kiện ẩm ướt và nhiệt độ cao.",
    cause: "Nấm Rhizopus stolonifer xâm nhập qua vết thương trên vỏ trái.",
    symptoms: ["Vết thâm nâu lan rộng trên vỏ", "Trái mềm, có mùi chua", "Sợi nấm trắng phủ bề mặt"],
    treatment: ["Loại bỏ trái bệnh khỏi vườn", "Phun thuốc gốc đồng định kỳ", "Giữ vườn thông thoáng, thoát nước tốt"],
  },
  {
    name: "Sâu đục trái",
    scientific: "Jackfruit borer",
    color: "#854F0B",
    description: "Sâu non đục vào trong trái, gây tổn thương nghiêm trọng và tạo điều kiện cho nấm bệnh xâm nhập.",
    cause: "Bướm trưởng thành đẻ trứng lên vỏ trái non, sâu nở ra đục vào bên trong.",
    symptoms: ["Lỗ đục nhỏ trên vỏ trái", "Phân sâu màu nâu bám quanh lỗ", "Trái bị chảy mủ bất thường"],
    treatment: ["Bao trái khi còn non", "Phun thuốc trừ sâu sinh học", "Thu gom và tiêu huỷ trái rụng"],
  },
  {
    name: "Bệnh thán thư",
    scientific: "Anthracnose",
    color: "#BA7517",
    description: "Bệnh do nấm Colletotrichum gây ra, ảnh hưởng đến lá, hoa và trái mít.",
    cause: "Nấm Colletotrichum gloeosporioides phát triển trong điều kiện ẩm cao.",
    symptoms: ["Đốm nâu tròn trên lá và trái", "Vết bệnh lõm xuống, có viền vàng", "Trái non rụng sớm"],
    treatment: ["Cắt tỉa cành lá bệnh", "Phun Mancozeb hoặc Carbendazim", "Tăng cường dinh dưỡng cho cây"],
  },
  {
    name: "Phấn trắng",
    scientific: "Powdery mildew",
    color: "#0F6E56",
    description: "Lớp phấn trắng phủ trên lá non và hoa, làm giảm khả năng quang hợp và đậu trái.",
    cause: "Nấm Oidium phát triển trong điều kiện khô và nhiệt độ trung bình.",
    symptoms: ["Lớp bột trắng trên lá non", "Lá bị xoăn, biến dạng", "Hoa khô, không đậu trái"],
    treatment: ["Phun lưu huỳnh hoặc Sulfur", "Tỉa cành tạo độ thông thoáng", "Tránh tưới nước lên lá vào chiều tối"],
  },
];

function Card({ d }: { d: Disease }) {
  const [open, setOpen] = useState<string | null>("symptoms");
  const Section = ({ id, title, items }: { id: string; title: string; items: string[] | string }) => {
    const isOpen = open === id;
    return (
      <div className="border-t">
        <button
          onClick={() => setOpen(isOpen ? null : id)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-muted/50"
        >
          <span>{title}</span>
          <ChevronDown className={`size-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>
        {isOpen && (
          <div className="px-4 pb-3 text-sm text-muted-foreground">
            {Array.isArray(items) ? (
              <ul className="list-disc pl-5 space-y-1">{items.map((x) => <li key={x}>{x}</li>)}</ul>
            ) : <p>{items}</p>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-lg border bg-card overflow-hidden flex flex-col">
      <div className="px-5 py-4 text-white" style={{ backgroundColor: d.color }}>
        <div className="text-base font-semibold">{d.name}</div>
        <div className="text-xs opacity-90 italic">{d.scientific}</div>
      </div>
      <div className="px-5 py-4 text-sm text-muted-foreground line-clamp-2">{d.description}</div>
      <Section id="cause"     title="Nguyên nhân" items={d.cause} />
      <Section id="symptoms"  title="Triệu chứng" items={d.symptoms} />
      <Section id="treatment" title="Điều trị"    items={d.treatment} />
    </div>
  );
}

function Guide() {
  return (
    <>
      <PageHeader title="Cẩm nang" subtitle="Hướng dẫn nhận biết và xử lý các bệnh thường gặp trên cây mít" />
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {diseases.map((d) => <Card key={d.name} d={d} />)}
        </div>
      </div>
    </>
  );
}
