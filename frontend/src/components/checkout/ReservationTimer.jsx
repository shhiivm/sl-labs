
import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

function getRemainingTime(expiresAt) {
  return Math.max(
    0,
    Math.ceil(expiresAt - Date.now() / 1000)
  );
}

export default function ReservationTimer({
  expiresAt,
}) {
  const [remaining, setRemaining] = useState(
    () => getRemainingTime(expiresAt)
  );

  useEffect(() => {
    const updateTimer = () => {
      setRemaining(getRemainingTime(expiresAt));
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

  const expired = remaining === 0;

  return (
    <div
      className={`rounded-3xl border p-6 text-center ${
        expired
          ? "border-red-200 bg-red-50"
          : "border-[#E8E3DA] bg-[#F8F5ED]"
      }`}
    >
      <Clock
        className={`mx-auto h-6 w-6 ${
          expired
            ? "text-red-600"
            : "text-[#B88746]"
        }`}
      />

      <p className="mt-3 text-sm font-medium text-[#666666]">
        {expired
          ? "Reservation time has elapsed"
          : "Your inventory reservation expires in"}
      </p>

      <p
        className={`mt-2 text-4xl font-semibold tabular-nums ${
          expired
            ? "text-red-600"
            : "text-[#1F3A2D]"
        }`}
      >
        {formattedTime}
      </p>

      <p className="mt-3 text-xs leading-6 text-[#666666]">
        {expired
          ? "Please return to checkout to start a new order."
          : "Your selected products are temporarily reserved."}
      </p>
    </div>
  );
}
