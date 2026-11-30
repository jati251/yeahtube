import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 52%, #06b6d4 100%)",
          borderRadius: 9,
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M9.5 10.5H15.8L20.5 19L17.4 24.4L9.5 10.5Z" fill="#ffffff" />
          <path d="M30.5 10.5H24.2L17.4 22.4V30.5H22.6V23.8L30.5 10.5Z" fill="#bae6fd" />
          <path d="M17.4 22.4L22.6 23.8V30.5H17.4V22.4Z" fill="#ffffff" />
        </svg>
      </div>
    ),
    {
      ...size,
    },
  );
}
