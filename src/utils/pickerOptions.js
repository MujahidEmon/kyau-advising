export const semesterOptions = Array.from({ length: 8 }, (_, index) => {
  const semester = index + 1;
  const suffix = semester === 1 ? "st" : semester === 2 ? "nd" : semester === 3 ? "rd" : "th";
  return { label: `${semester}${suffix} Semester`, value: `${semester}${suffix} Semester` };
});

export const batchOptions = ["all", "CSE-14", "CSE-15", "CSE-16", "CSE-17", "CSE-18", "CSE-19", "CSE-20", "CSE-21", "CSE-22", "CSE-23", "CSE-24"].map((batch) => ({
  label: batch === "all" ? "All Batches" : batch.replace("CSE-", "") + "th Batch",
  value: batch,
}));

export const noticeAudienceOptions = [
  { label: "All Faculty Members", value: "faculty" },
  { label: "All Students", value: "students" },
];

export const nextDateOptions = Array.from({ length: 45 }, (_, index) => {
  const date = new Date();
  date.setDate(date.getDate() + index);
  const value = date.toISOString().slice(0, 10);
  return {
    label: date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }),
    value,
  };
});

export const timeOptions = Array.from({ length: 22 }, (_, index) => {
  const hour = 8 + Math.floor(index / 2);
  const minute = index % 2 === 0 ? "00" : "30";
  const value = `${String(hour).padStart(2, "0")}:${minute}`;
  const label = new Date(`2026-01-01T${value}:00`).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return { label, value };
});
