
import React from "react";

interface DeliveredStampProps {
  date: string;
}

const DeliveredStamp: React.FC<DeliveredStampProps> = ({ date }) => {
  return (
    <div
      className="delivered-stamp"
      style={{
        width: "170px",
        height: "170px",
        margin: "0 auto",
      }}
    >
      <svg
        viewBox="0 0 240 240"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          width: "100%",
          height: "100%",
          display: "block",
        }}
      >
        <defs>
  {/* Top text - centered in circular border */}
  <path
    id="topCurve"
    d="M 36,120 A 84,84 0 0,1 204,120"
    fill="none"
  />

  {/* Bottom text - centered in circular border */}
  <path
    id="bottomCurve"
    d="M 24,120 A 96,96 0 0,0 216,120"
    fill="none"
  />
</defs>

        {/* OUTER DOUBLE CIRCLE */}
        <circle
          cx="120"
          cy="120"
          r="112"
          fill="none"
          stroke="#172F9F"
          strokeWidth="3"
        />

        <circle
          cx="120"
          cy="120"
          r="105"
          fill="none"
          stroke="#172F9F"
          strokeWidth="2"
        />

        {/* INNER CIRCLE */}
        <circle
          cx="120"
          cy="120"
          r="75"
          fill="none"
          stroke="#172F9F"
          strokeWidth="3"
        />

        {/* TOP BUSINESS NAME */}
       <text
  fill="#172F9F"
  fontSize="17"
  fontWeight="900"
  letterSpacing="1"
  style={{ wordSpacing: "8px" }}
>
  <textPath
    href="#topCurve"
    startOffset="50%"
    textAnchor="middle"
    
  >
    HAMBIRE  JEWELLERY
  </textPath>
</text>

        {/* BOTTOM LOCATION */}
       <text
  fill="#172F9F"
  fontSize="17"
  fontWeight="900"
  letterSpacing="1"
  style={{ wordSpacing: "5px" }}
>
  <textPath
    href="#bottomCurve"
    startOffset="50%"
    textAnchor="middle"
  >
   SINCE 1977 . RAMAYAMPET
  </textPath>
</text>

        {/* LEFT STAR */}
        <text
          x="31"
          y="118"
          fill="#172F9F"
          fontSize="19"
          textAnchor="middle"
        >
          ★
        </text>

        {/* RIGHT STAR */}
        <text
          x="208"
          y="118"
          fill="#172F9F"
          fontSize="19"
          textAnchor="middle"
        >
          ★
        </text>

        {/* TICK MARK */}
        <path
          d="M 104 77 L 116 89 L 140 63"
          fill="none"
          stroke="#172F9F"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* DELIVERED TEXT */}
        <text
          x="120"
          y="123"
          fill="#172F9F"
          fontSize="22"
          fontWeight="900"
          textAnchor="middle"
          letterSpacing="-0.5"
        >
          DELIVERED
        </text>

        {/* HORIZONTAL LINE */}
        <line
          x1="70"
          y1="137"
          x2="170"
          y2="137"
          stroke="#172F9F"
          strokeWidth="2"
        />

        {/* DELIVERY DATE */}
        <text
          x="120"
          y="158"
          fill="#172F9F"
          fontSize="16"
          fontWeight="900"
          textAnchor="middle"
        >
          {date}
        </text>
      </svg>
    </div>
  );
};

export default DeliveredStamp;
