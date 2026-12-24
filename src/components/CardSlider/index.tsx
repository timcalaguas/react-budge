//@ts-expect-error
import { Splide, SplideSlide } from "@splidejs/react-splide";
import Card from "../Card";
import { LogProps } from "../Log";

interface CardSliderProps {
  totals: LogProps[];
  onVaultSettingsClick?: () => void;
}

export default function CardSlider({
  totals,
  onVaultSettingsClick,
}: CardSliderProps) {
  return (
    <div className="w-full px-4 pb-7 mb-5">
      {totals.length > 0 && (
        <Splide
          aria-label="Total Slider"
          options={{
            type: "loop",
            perPage: 1,
            gap: "1rem",
            arrows: false,
            pagination: true,
          }}
        >
          {totals.map((total) => (
            <SplideSlide key={total.title}>
              <Card
                icon={total.icon}
                money={total.amount}
                title={total.title}
                onSettingsClick={
                  total.title === "Vault" ? onVaultSettingsClick : undefined
                }
              />
            </SplideSlide>
          ))}
        </Splide>
      )}
    </div>
  );
}
