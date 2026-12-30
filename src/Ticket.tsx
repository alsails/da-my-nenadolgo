import { useEffect, useRef, useState } from "react";
import { art, Icon } from "./Art";
export function Ticket() {
  const ref = useRef<HTMLCanvasElement>(null),
    [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!,
      paper = new Image();
    paper.src = art + "ticket.webp";
    Promise.all([
      paper.decode(),
      document.fonts.load("120px Script", "Баб Юля"),
      document.fonts.load("54px Body", "Предъявить"),
    ]).then(() => {
      ctx.drawImage(paper, 0, 0, 1086, 1448);
      const red = "#95291a",
        blue = "#172847";
      function line(str: string, y: number, font: string, color = blue) {
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.textAlign = "center";
        ctx.fillText(str, 543, y, 942);
      }
      line("ТАЛОН", 443, "bold 139px Georgia, serif", red);
      line("НА ПОДАРОК", 562, "bold 119px Georgia, serif", red);
      line("Баб Юля", 732, "154px Script", blue);
      ctx.fillStyle = red;
      ctx.fillRect(108, 783, 870, 94);
      line("Предъявить Машику лично", 849, "57px Body", "#fff0d6");
      line("Выдаёт Шебур  /  u_rascheska  /  № 0002027", 951, "43px Body");
      line("1 подарок   •   0 ₽   •   Бессрочно", 1010, "39px Body");
      line("Обмен на дачные работы не предусмотрен.", 1072, "34px Body");
      line("С Новым 2027 годом!", 1165, "56px Script", red);
      setReady(true);
    });
  }, []);
  function save() {
    const a = document.createElement("a");
    a.download = "Талон_Баб_Юли_2027.png";
    a.href = ref.current!.toDataURL();
    a.click();
  }
  return (
    <>
      <canvas
        ref={ref}
        width="1086"
        height="1448"
        aria-label="Талон на подарок — Баб Юля. Предъявить Машику лично."
      />
      <button disabled={!ready} className="primary" onClick={save}>
        Сохранить талон <Icon id="download" />
      </button>
    </>
  );
}
