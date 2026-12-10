import { CAMPAIGN_CHALLENGE_DATE, CAMPAIGN_GOAL } from "./constants";
import { type SupporterDonation } from "./page";
import { formatCurrency, formatTimeAgo } from "./utils";

export default function Progress({
  donations,
  showChallenge,
}: {
  donations?: SupporterDonation[];
  showChallenge?: boolean;
}) {
  const totalDonations = donations?.length ?? 0;

  if (!donations || donations.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2 bg-[rgb(106,129,99)]">
      <div className="flex flex-col gap-2">
        <label className="font-bold" htmlFor="progress">
          {totalDonations} of {CAMPAIGN_GOAL} supporters
        </label>
        <div className="relative w-full h-5 bg-[rgba(0,0,0,.1)] rounded-full overflow-hidden">
          <div
            aria-valuenow={totalDonations}
            aria-valuemax={CAMPAIGN_GOAL}
            aria-valuemin={0}
            className="h-full bg-black starting:w-0! transition-[width] ease-in-out duration-750 relative"
            id="progress"
            role="progressbar"
            style={{
              width: `${Math.min(1, totalDonations / CAMPAIGN_GOAL) * 100}%`,
            }}
          ></div>
        </div>
      </div>
      <ul className="flex flex-col divide-y divide-[rgba(0,0,0,.25)]">
        {donations.slice(0, 5).map((donation) => {
          return (
            <li className="flex justify-between p-1" key={donation.id}>
              <span className="flex items-center gap-2">
                Someone donated{" "}
                {formatCurrency(donation.amount, donation.currency)}
                {showChallenge &&
                  donation.datePurchased > CAMPAIGN_CHALLENGE_DATE && (
                    <span className="bg-yellow rounded-sm px-1 py-0.5 text-foreground font-bold text-sm">
                      +$100
                    </span>
                  )}
              </span>
              <span>{formatTimeAgo(donation.datePurchased)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
