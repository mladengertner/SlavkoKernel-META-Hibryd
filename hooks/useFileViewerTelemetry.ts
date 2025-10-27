import { useRef, useCallback, useEffect } from 'react';
import { analytics } from '../services/analyticsService';

/**
 * Defines the structure for the ceremonial SlavkoScore™ object.
 */
export interface SessionScoreData {
  finalScore: number;
  title: string;
  components: {
    efficiency: number;
    focus: number;
    quality: number;
    bonus: number;
  };
}


/**
 * This hook encapsulates telemetry logic for the FileViewer component.
 * It tracks user interactions and emits a summary event upon unmount,
 * including the ceremonial SlavkoScore™.
 * @param onSessionComplete - A callback to be invoked with the score data upon unmount.
 */
export const useFileViewerTelemetry = (onSessionComplete?: (score: SessionScoreData) => void) => {
  const metrics = useRef({
    sessionStartTime: Date.now(),
    fileOpenCount: 0, // Total clicks/switches
    zipTriggerCount: 0,
    errorCount: 0,
    openedFilePaths: new Set<string>(), // Unique files
  });

  const trackFileOpened = useCallback((filePath: string) => {
    metrics.current.fileOpenCount += 1;
    metrics.current.openedFilePaths.add(filePath);
    analytics.track('FileOpened', {
      filePath,
      totalOpens: metrics.current.fileOpenCount,
      uniqueOpens: metrics.current.openedFilePaths.size,
    });
  }, []);

  const trackZipTriggered = useCallback(() => {
    metrics.current.zipTriggerCount += 1;
    analytics.track('ZipTriggered', { count: metrics.current.zipTriggerCount });
  }, []);

  const trackErrorOccurred = useCallback(() => {
    metrics.current.errorCount += 1;
    analytics.track('FileViewerErrorOccurred', { count: metrics.current.errorCount });
  }, []);

  // Effect to emit a summary of the session when the component is unmounted.
  useEffect(() => {
    const sessionMetrics = metrics.current;
    
    // The returned function is the cleanup function that runs on unmount.
    return () => {
      const sessionEndTime = Date.now();
      const sessionDurationMs = sessionEndTime - sessionMetrics.sessionStartTime;
      const sessionDurationMinutes = sessionDurationMs / (1000 * 60);

      const totalSwitches = sessionMetrics.fileOpenCount;
      const uniqueFiles = sessionMetrics.openedFilePaths.size;
      
      // --- SlavkoScore™ Calculation ---
      // Efikasnost (Efficiency): Rewards opening more unique files in less time.
      const efficiencyFactor = sessionDurationMinutes > 0.01 ? uniqueFiles / sessionDurationMinutes : uniqueFiles * 100;

      // Fokus (Focus): Rewards opening new files over switching between existing ones.
      const reopenCount = totalSwitches - uniqueFiles;
      const focusFactor = uniqueFiles > 0 ? Math.max(0, 1 - (reopenCount / uniqueFiles)) : 1;

      // Kvaliteta (Quality): Penalizes errors.
      const qualityFactor = 1 / (1 + sessionMetrics.errorCount);

      // Bonus Završetka (Completion Bonus): Rewards generating the final artifact.
      const completionBonus = sessionMetrics.zipTriggerCount > 0 ? 1.2 : 1.0;

      // Final Score Calculation
      const sessionScore = (efficiencyFactor * focusFactor * qualityFactor * completionBonus);
      
      const getScoreTitle = (score: number): string => {
          if (score > 150) return "Slavko Architect";
          if (score > 75) return "Kernel Operator";
          if (score > 25) return "Session Cadet";
          return "System Observer";
      }
      
      const scoreData: SessionScoreData = {
        finalScore: parseFloat(sessionScore.toFixed(2)),
        title: getScoreTitle(sessionScore),
        components: {
          efficiency: parseFloat(efficiencyFactor.toFixed(2)),
          focus: parseFloat(focusFactor.toFixed(2)),
          quality: parseFloat(qualityFactor.toFixed(2)),
          bonus: completionBonus,
        }
      };

      analytics.track('FileViewerSessionSummary', {
        durationSeconds: parseFloat((sessionDurationMs / 1000).toFixed(2)),
        filesOpened: totalSwitches,
        uniqueFilesOpened: uniqueFiles,
        zipsGenerated: sessionMetrics.zipTriggerCount,
        errorsEncountered: sessionMetrics.errorCount,
        slavkoScore: scoreData,
      });

      // Invoke the callback to lift the score data up to the parent component.
      if (onSessionComplete) {
        onSessionComplete(scoreData);
      }
    };
  }, [onSessionComplete]); // Empty dependency array ensures this effect runs only once on mount.

  return { trackFileOpened, trackZipTriggered, trackErrorOccurred };
};