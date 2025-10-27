// This is a mock analytics service for demonstration purposes.
// In a real-world application, this module would integrate with a
// third-party analytics provider like Google Analytics, Mixpanel, or Segment.

interface AnalyticsPayload {
  [key: string]: any;
}

export const analytics = {
  /**
   * Tracks a custom event with a given name and payload.
   * @param {string} eventName - The name of the event to track.
   * @param {AnalyticsPayload} payload - An object containing event properties.
   */
  track: (eventName: string, payload: AnalyticsPayload): void => {
    console.log(
      `%c[Analytics Event]%c ${eventName}`,
      'color: #8E44AD; font-weight: bold;',
      'color: inherit;',
      {
        ...payload,
        timestamp: new Date().toISOString(),
      }
    );
  },
};