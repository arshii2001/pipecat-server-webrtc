import { useEffect, useMemo } from 'react';

import type { PipecatBaseChildProps } from '@pipecat-ai/voice-ui-kit';
import {
  ConnectButton,
  ConversationPanel,
  EventsPanel,
  UserAudioControl,
} from '@pipecat-ai/voice-ui-kit';

import type { TransportType } from '../../config';
import { TransportSelect } from './TransportSelect';

// ---------------------------------------------------------------------------
// Curriculum data: grade → list of { index, label }
// Mirrors the entries in 3_counting_final.json
// ---------------------------------------------------------------------------
const CURRICULUM_MAP: Record<string, { index: number; label: string }[]> = {
  '3': [
    { index: 1, label: 'Counting and Understanding Place Value up to 999' },
    { index: 2, label: 'Comparing Three-Digit Numbers Using Place Value' },
    { index: 3, label: 'Adding Two- and Three-Digit Numbers with Place Value Understanding' },
    { index: 4, label: 'Understanding Subtraction with Place Value up to 999' },
    { index: 5, label: 'Solving Two-Step Problems with Addition and Subtraction (I)' },
    { index: 6, label: 'Solving Two-Step Addition and Subtraction Problems up to 999 (II)' },
    { index: 7, label: 'Understanding Multiplication as Repeated Addition and Equal Grouping' },
    { index: 8, label: 'Understanding Division as Equal Sharing and Repeated Subtraction' },
    { index: 9, label: 'Understanding Half, One-Fourth and Three-Fourths as Equal Parts' },
    { index: 10, label: 'Understanding Length: Estimation and Measurement' },
    { index: 11, label: 'Understanding Weight Using Grams and Kilograms' },
    { index: 12, label: 'Exploring Capacity: Comparing and Measuring Containers' },
    { index: 13, label: 'Understanding Dates, Days and Time through the Calendar' },
    { index: 14, label: 'Reading Time to the Hour Using Analog and Digital Clocks' },
    { index: 15, label: 'Exploring Number Patterns within Hundreds' },
  ],
  '4': [
    { index: 16, label: 'Adding Four-Digit Numbers with Regrouping' },
    { index: 17, label: 'Subtracting Four-Digit Numbers with Regrouping' },
    { index: 18, label: 'Multiplying Multi-Digit Numbers through Place Value' },
    { index: 19, label: 'Understanding Division through Grouping and Decomposition' },
    { index: 20, label: 'Understanding Fractions as Parts of a Collection' },
    { index: 21, label: 'Understanding Measurement: Units, Conversions, and Perimeter' },
    { index: 22, label: 'Understanding Metre and Centimetre: Converting Between Units' },
    { index: 23, label: 'Understanding Time Intervals and Duration Using Clocks and Calendars (I)' },
    { index: 24, label: 'Reading Clock Time in Hours and Minutes with AM and PM' },
    { index: 25, label: 'Understanding the 12-Hour and 24-Hour Clock Systems' },
    { index: 26, label: 'Organising and Interpreting Data Using Tables and Bar Graphs' },
  ],
  '5': [
    { index: 27, label: 'Understanding and Generating Equivalent Fractions' },
    { index: 28, label: 'Understanding and Comparing Fractions Using Structure' },
    { index: 29, label: 'Applying Fractions in Real-Life Situations' },
    { index: 30, label: 'Applying Measurement Concepts Across Weight and Capacity' },
    { index: 31, label: 'Understanding Large Numbers Beyond Thousands' },
    { index: 32, label: 'Understanding Factors, Multiples, and Their Relationships' },
    { index: 33, label: 'Relating and Converting Units of Length Across Metric Systems' },
    { index: 34, label: 'Understanding Area of Rectangles and Squares (I)' },
    { index: 35, label: 'Understanding Area and Perimeter of Rectangular Regions (II)' },
  ],
};

const GRADES = ['3', '4', '5'] as const;

// ---------------------------------------------------------------------------
// Component props
// ---------------------------------------------------------------------------
interface AppProps extends PipecatBaseChildProps {
  transportType: TransportType;
  onTransportChange: (type: TransportType) => void;
  availableTransports: TransportType[];
  grade: string;
  topicIndex: number;
  onGradeChange: (grade: string) => void;
  onTopicIndexChange: (index: number) => void;
}

// ---------------------------------------------------------------------------
// App component
// ---------------------------------------------------------------------------
export const App = ({
  client,
  handleConnect,
  handleDisconnect,
  transportType,
  onTransportChange,
  availableTransports,
  grade,
  topicIndex,
  onGradeChange,
  onTopicIndexChange,
}: AppProps) => {
  useEffect(() => {
    client?.initDevices();
  }, [client]);

  const showTransportSelector = availableTransports.length > 1;

  // Topics available for the currently selected grade
  const topicsForGrade = useMemo(
    () => CURRICULUM_MAP[grade] ?? [],
    [grade]
  );

  // When the grade changes, reset topicIndex to the first topic for that grade
  const handleGradeChange = (newGrade: string) => {
    onGradeChange(newGrade);
    const firstTopic = CURRICULUM_MAP[newGrade]?.[0];
    if (firstTopic) {
      onTopicIndexChange(firstTopic.index);
    }
  };

  return (
    <div className="flex flex-col w-full h-full">
      {/* ------------------------------------------------------------------ */}
      {/* Top bar: transport selector + curriculum selectors + controls       */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        {/* Left: transport select (only when multiple transports) */}
        {showTransportSelector ? (
          <TransportSelect
            transportType={transportType}
            onTransportChange={onTransportChange}
            availableTransports={availableTransports}
          />
        ) : (
          <div />
        )}

        {/* Centre: Grade + Topic selectors */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Grade selector */}
          <div className="flex flex-col gap-0.5">
            <label
              htmlFor="grade-select"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Grade
            </label>
            <select
              id="grade-select"
              value={grade}
              onChange={(e) => handleGradeChange(e.target.value)}
              className="
                rounded-md border border-border bg-background text-foreground
                px-3 py-1.5 text-sm font-medium shadow-sm
                focus:outline-none focus:ring-2 focus:ring-primary
                cursor-pointer min-w-[80px]
              "
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
          </div>

          {/* Topic / Index selector */}
          <div className="flex flex-col gap-0.5">
            <label
              htmlFor="topic-select"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Topic
            </label>
            <select
              id="topic-select"
              value={topicIndex}
              onChange={(e) => onTopicIndexChange(Number(e.target.value))}
              className="
                rounded-md border border-border bg-background text-foreground
                px-3 py-1.5 text-sm font-medium shadow-sm
                focus:outline-none focus:ring-2 focus:ring-primary
                cursor-pointer max-w-[320px] truncate
              "
            >
              {topicsForGrade.map((topic) => (
                <option key={topic.index} value={topic.index}>
                  {topic.index}. {topic.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: audio control + connect button */}
        <div className="flex items-center gap-4">
          <UserAudioControl size="lg" />
          <ConnectButton
            size="lg"
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
          />
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Conversation panel                                                  */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex-1 overflow-hidden px-4">
        <div className="h-full overflow-hidden">
          <ConversationPanel />
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Events panel                                                         */}
      {/* ------------------------------------------------------------------ */}
      <div className="h-96 overflow-hidden px-4 pb-4">
        <EventsPanel />
      </div>
    </div>
  );
};
