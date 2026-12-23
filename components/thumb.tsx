import Image from "next/image";

/** A close look at one place, by day or by night like the rest of the page. Only the one that shows is fetched. */
export function Thumb({ name, sizes }: { name: string; sizes: string }) {
  return (
    <>
      {["day", "night"].map((time) => (
        <Image key={time} className={`if-${time}`} src={`/town/${time}/${name}-thumb.webp`} alt="" width={420} height={247} sizes={sizes} />
      ))}
    </>
  );
}
