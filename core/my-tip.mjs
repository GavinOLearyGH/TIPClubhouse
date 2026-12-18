/** Reserved contract only. V0.1 has no identity, storage, events, accounts or cross-app reads. */
export const MY_TIP_CONTRACT_VERSION=1;
export const myTipCapabilities=Object.freeze({
 identity:false,verifiedCompetitionProfile:false,achievements:false,gameHistory:false,
 savedDrills:false,coachingJournal:false,developmentActivity:false,recents:false,favourites:false,recommendations:false
});
// Future product references use stable registry IDs; never infer player identity from a device.
