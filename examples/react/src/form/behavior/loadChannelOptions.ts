import { CHANNEL_OPTIONS } from "../fields";
import { orderBehaviors } from "../orderBehaviors";

const { loadOptions } = orderBehaviors;

/** Les canaux de la barre de contexte, une liste statique posée comme les autres : par une réaction. */
export const loadChannelOptions = loadOptions({ field: "channel", fetch: () => Promise.resolve(CHANNEL_OPTIONS) });
