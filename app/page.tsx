import Image from "next/image";
import { connection } from "next/server";

import api from "./api";
import Confetti from "./confetti";
import Form, { DonateButton } from "./form";
import { clearAccessToken, getAccessToken } from "./oauth";
import Posts from "./posts";
import Progress from "./progress";
import SocialLinks from "./social-links";
import {
  ARTIST_ID,
  CAMPAIGN_START_DATE,
  CAMPAIGN_CHALLENGE_DATE,
  CAMPAIGN_GOAL,
  CAMPAIGN_CHALLENGE_GOAL,
} from "./constants";

export interface SupporterDonation {
  id: string;
  amount: number;
  currency?: string;
  datePurchased: string;
  tips?: unknown[];
  artistUserSubscriptionCharges?: unknown[];
}

function SectionInfo({
  donations,
  showChallenge,
}: {
  donations?: SupporterDonation[];
  showChallenge?: boolean;
}) {
  return (
    <section className={`contents`}>
      <div className="col-span-full row-start-1 relative left-1/2 -translate-x-1/2 w-screen -mt-[calc(1rem+34px)] md:-mt-[calc(2rem+34px)] lg:-mt-[calc(4rem+34px)] xl:-mt-[calc(8rem+34px)] bg-[rgb(106,129,99)]" />
      <div className="z-10 col-start-1 row-start-1 py-8 flex flex-col gap-8 text-white">
        <div className="flex flex-col gap-4 md:gap-8">
          <div>
            <h1>Feed the birds</h1>
            <p className={`font-bold text-xl`}>
              Support another year of independent music on Mirlo
            </p>
          </div>
          <DonateButton />
        </div>
        <div className="relative mt-28 lg:mt-40 xl:mt-56">
          <Image
            alt=""
            className="pointer-events-none absolute -top-[50vw] md:-top-[380px] lg:-top-[220px] [@media(min-width:1100px)]:-top-[22vw] [@media(min-width:1200px)]:-top-[20vw] [@media(min-width:1366px)]:-top-[300px] -left-[50px] z-[-1] max-w-none w-[calc(100%+50px)] h-auto"
            height={2894}
            loading="eager"
            src="/hero.png"
            unoptimized
            width={2478}
          />
          <div className="bg-[rgb(236,187,194)] w-full aspect-16/9">
            <video
              className="w-full h-full"
              controls
              poster="/video-thumb.jpg"
              src="/video.webm"
            ></video>
          </div>
        </div>
        <Progress donations={donations} showChallenge={showChallenge} />
      </div>
      <div className="col-start-1 row-start-2 flex flex-col gap-1 md:gap-2">
        <p>
          Three years ago, a handful of musicians started building a home for
          independent music that no tech company can buy, sell, or squeeze.
          Since then we’ve built a space that is sustainable, thoughtful, and
          caring; run by the people who use it. Artists and labels set their own
          prices, listeners pay them directly, and artists choose how much goes
          to keeping Mirlo running. We're a part of a growing network of
          independent music sites, so fans can find your music even if they’ve
          never heard of us.
        </p>
      </div>
      <div className="col-start-1 lg:row-start-3 pb-8 flex flex-col gap-8">
        <div className={`flex flex-col gap-1 md:gap-2`}>
          <h2>About Feed the Birds 2026</h2>
          <p>
            We’re proud of what we’ve built so far: a friendly and transparently
            run corner of the internet where musicians decide how and where
            their music is shared and sold, and what it looks like when they do
            (and we’ve loved discovering and sharing what we find on Mirlo
            through our Mirlo Mondays). Not only are we putting care and effort
            into a great musician experience, our hope is that others take what
            we build and try it out in their own contexts.
          </p>
          <p>
            We’ve done almost all of this as volunteers. In order for this
            project to truly be billionaire-proof, we couldn't follow the usual
            route of selling equity to venture capital firms. Our worker
            cooperative structure ensures that the people who put the time into
            building it are the ones who have a say in where we go from here.
            Now imagine what we could do with a little bit of money. Music and
            culture shouldn’t belong to a few big companies, so we're incredibly
            grateful for anything you can offer to help us keep the lights on
            for another year.
          </p>
        </div>
        <Posts />
        <div className="flex flex-col gap-1 md:gap-2">
          <h2>Join the conversation</h2>
          <SocialLinks />
        </div>
      </div>
    </section>
  );
}

export default async function Home() {
  await connection();
  const startDate = new Date(CAMPAIGN_START_DATE).getTime();
  let donations: SupporterDonation[] = [];
  try {
    const accessToken = await getAccessToken();
    const searchParams = new URLSearchParams({
      artistIds: ARTIST_ID,
      take: "500",
    });
    const response = await api.request<{ results: SupporterDonation[] }>(
      `manage/sales?${searchParams.toString()}`,
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    donations = response.results
      .filter(
        (item) =>
          new Date(item.datePurchased).getTime() >= startDate &&
          ((item.tips && item.tips.length > 0) ||
            (item.artistUserSubscriptionCharges &&
              item.artistUserSubscriptionCharges.length > 0)),
      )
      .sort(
        (a, b) =>
          new Date(b.datePurchased).getTime() -
          new Date(a.datePurchased).getTime(),
      );
  } catch (error) {
    clearAccessToken();
    console.error(error);
  }

  const totalChallengeDonations = donations.filter(
    (donation) => donation.datePurchased >= CAMPAIGN_CHALLENGE_DATE,
  ).length;
  const showChallenge = totalChallengeDonations < CAMPAIGN_CHALLENGE_GOAL;

  return (
    <div className="overflow-x-clip p-4 md:p-8 lg:p-16 xl:p-24 bg-stone-200">
      <Confetti />
      <div className="max-w-screen-xl mx-auto">
        <header className="relative z-10">
          <Image
            alt="Mirlo"
            className="invert"
            src="/logo.svg"
            width={101}
            height={34}
          />
        </header>
        <main>
          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-x-16">
            <SectionInfo donations={donations} showChallenge={showChallenge} />
            <div
              className="z-10 row-start-3 lg:col-start-2 lg:row-start-1 lg:row-span-3 self-start lg:sticky inset-bs-4 md:inset-bs-8 lg:inset-bs-16 xl:inset-bs-32"
              id="form"
            >
              {showChallenge && (
                <div className={`bg-yellow p-4 md:p-8 rounded-lg w-full mbe-4`}>
                  <p>
                    Thanks to a generous "challenge grant" from one of our
                    supporters in honor of our 3rd birthday,{" "}
                    <strong>
                      each of the next{" "}
                      {CAMPAIGN_CHALLENGE_GOAL - totalChallengeDonations}{" "}
                      donations we receive will be worth an additional $100 to
                      Mirlo.
                    </strong>{" "}
                    Help us reach our goal!
                  </p>
                </div>
              )}
              <Form />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
