export type UpcomingCall = {
  id: string;
  dow: string;
  day: string;
  initial: string;
  name: string;
  time: string;
  mode: "Video" | "Voice";
  mins: string;
  price: string;
  live: boolean;
  /** Minutes from "now" until the call starts. Mock data: replace with a real timestamp from the API. */
  startsInMin: number;
  durationMin: number;
};

export const upcoming: UpcomingCall[] = [
  { id: "kabir", dow: "Today", day: "5", initial: "K", name: "Kabir Singh", time: "4:00 – 4:30 PM", mode: "Video", mins: "30 min", price: "₹1,500", live: true, startsInMin: 10, durationMin: 30 },
  { id: "ananya", dow: "Wed", day: "7", initial: "A", name: "Ananya Rao", time: "6:00 – 6:15 PM", mode: "Voice", mins: "15 min", price: "₹800", live: false, startsInMin: 2 * 24 * 60, durationMin: 15 },
  { id: "meera", dow: "Sat", day: "10", initial: "M", name: "Meera Iyer", time: "12:00 – 12:30 PM", mode: "Video", mins: "30 min", price: "₹1,500", live: false, startsInMin: 5 * 24 * 60, durationMin: 30 },
];
