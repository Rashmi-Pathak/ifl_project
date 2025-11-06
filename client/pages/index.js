// This is your FINAL updated Homepage: /client/pages/index.js

import Hero from '../components/Hero';
import QuickLinks from '../components/QuickLinks';
import VideoScroller from '../components/VideoScroller';
import PointsTableSnippet from '../components/PointsTableSnippet';
import TopPerformers from '../components/TopPerformers';
import EngagementZone from '../components/EngagementZone'; 
import LatestNews from '../components/LatestNews';       
import SeasonStats from '../components/SeasonStats';     // 1. Import
import ResultsSnippet from '../components/ResultsSnippet'; // 1. Import

export default function Home() {
  return (
    <>
      <Hero />
      <QuickLinks />
      <VideoScroller />
      <PointsTableSnippet />
      <TopPerformers />
      <EngagementZone />
      <LatestNews />

      {/* 2. Add the final components here */}
      <SeasonStats />
      <ResultsSnippet />

    </>
  );
}