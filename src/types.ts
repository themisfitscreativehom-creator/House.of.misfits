/** An event shown in the /events gallery. */
export interface HomEvent {
  id: string;
  name: string;
  details: string;
  image_url: string;
  /** ISO date string (YYYY-MM-DD) or null. */
  event_date: string | null;
  created_at: string;
}

/**
 * An achievement earned at an event. `sector_slug` optionally tags which team
 * earned it (malhaar | prahaar | mnd | fdl) so it also shows on that team's page.
 */
export interface Achievement {
  id: string;
  event_id: string | null;
  sector_slug: string | null;
  title: string;
  detail: string;
  created_at: string;
}

/** Achievement joined with a little info about its event (used on sector pages). */
export interface AchievementWithEvent extends Achievement {
  events: { id: string; name: string } | null;
}

/** A button on the /registrations page that opens a Google Form (or any https link). */
export interface RegistrationLink {
  id: string;
  label: string;
  url: string;
  /** Lower numbers appear first. */
  sort_order: number;
  created_at: string;
}
