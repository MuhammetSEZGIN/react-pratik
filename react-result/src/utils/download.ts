export function csvText(headers: string[], rows: (string | number | null)[][]) {
  const escape = (value: string | number | null) => {
    if (typeof value !== "string") return String(value ?? "");
    const safe = /^[\s\uFEFF]*[=+\-@]|^[\r\n\t]/.test(value)
      ? `'${value}`
      : value;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return (
    "\uFEFF" +
    [headers, ...rows].map((row) => row.map(escape).join(",")).join("\r\n")
  );
}

export function download(
  name: string,
  data: string | Blob,
  type = "text/csv;charset=utf-8",
) {
  const url =
    data instanceof Blob
      ? URL.createObjectURL(data)
      : data.startsWith("data:")
        ? data
        : URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  if (url.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(url), 1000);
}
