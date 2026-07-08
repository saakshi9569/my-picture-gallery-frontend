// const API_BASE_URL = "http://localhost:3002/api";
// export const BASE_URL = "http://localhost:3002";
// const QR_Code_URL = "http://localhost:3002";
// const FREE_SUBSCRIPTION_SLUG = "free_trial_1753697474"
// const FREE_SUBSCRIPTION_SLUG = "free_trial_1753708521";
export const BASE_URL = "https://staging.mypicturegallery.com/apis";
const API_BASE_URL = "https://staging.mypicturegallery.com/apis/api";
const QR_Code_URL = "https://staging.mypicturegallery.com";

const FREE_SUBSCRIPTION_SLUG = "free_trial_1753708521";

const HELCIM_PAY_BASE_URL = "https://secure.helcim.app/helcim-pay";

const URLS = {
  API_BASE_URL,
  BASE_URL,
  FREE_SUBSCRIPTION_SLUG,
  HELCIM_PAY_BASE_URL,
  login: `${API_BASE_URL}/login`,
  logout: `${API_BASE_URL}/logout`,
  getFAQ: `${API_BASE_URL}/faq`,
  deleteImage: `${API_BASE_URL}/delete/image`,
  deleteSelectedImages: `${API_BASE_URL}/delete-all/images`,
  CancelSubscriptionUrl: `${API_BASE_URL}/cancel-subscription`,
  subscription: `${API_BASE_URL}/subscription`,
  usersubscribe: `${API_BASE_URL}/usersubscription`,
  checkSubscription: `${API_BASE_URL}/checksubscription`,
  register: `${API_BASE_URL}/register`,
  imageFilter: `${API_BASE_URL}/imageFilter`,
  updateProfile: `${API_BASE_URL}/updateProfile`,
  uploadfile: `${API_BASE_URL}/uploadfile`,
  deleteAccount: `${API_BASE_URL}/deleteAccount`,
  listEvents: `${API_BASE_URL}/listEvents`,
  createEvent: `${API_BASE_URL}/createEvent`,
  createAlbum: `${API_BASE_URL}/createAlbum`,
  attendeeAccess: `${API_BASE_URL}/attendee-access`,
  photographerAccess: `${API_BASE_URL}/photographer-access`,
  ViewAllImages: `${API_BASE_URL}/extract-images`,
  attendeeViewAllImages: `${API_BASE_URL}/attendees/extract-images`,
  referralCode: `${API_BASE_URL}/referralCode`,
  downloadImage: `${API_BASE_URL}/createzip`,
  validationcheck: `${API_BASE_URL}/validate-helcim-hash`,
  getSignedUrl: `${API_BASE_URL}/get-signed-urls`,
  completeUpload: `${API_BASE_URL}/complete-upload`,
  albumAttendeeAccess: `${API_BASE_URL}/album/attendee-access`,
  albumPhotographerAccess: `${API_BASE_URL}/album/photographer-access`,
  modifyAlbum: `${API_BASE_URL}/album/modify`,
  albumImages: `${API_BASE_URL}/album/access-images`,
  attendeeAlbumImages: `${API_BASE_URL}/album/attendees/access-images`,
  albumMatchingImages: `${API_BASE_URL}/albums/matching-images`,
  albumMemoryUsage: `${API_BASE_URL}/album/memory-usage`,
  photographerUrl: `${QR_Code_URL}/events/photographer/#eventId#`,
  attendeesUrl: `${QR_Code_URL}/events/attendees/#eventId#`,
  albumQrCodeUrl: `${QR_Code_URL}/album/#userType#/#albumId#`,
  albumPhotographerUrl: `${QR_Code_URL}/album/photographer/#albumId#`,
  photographerHostAccess: `${API_BASE_URL}/photographer/host-access`,
  albumPhotographerHostAccess: `${API_BASE_URL}/album/photographer/host-access`,
  blinkImages: `${API_BASE_URL}/album/blink-images`,
  sendOTPUrl: `${API_BASE_URL}/send-otp`,
  verificationCode: `${API_BASE_URL}/verify-otp`,
  forgotPasword: `${API_BASE_URL}/forgot-password`,
  setDateUrl: `${API_BASE_URL}/get-details`,
  checkMemoryLimit: `${API_BASE_URL}/storage-limit-check`,
  userSubscriptionHistory: `${API_BASE_URL}/user/subscription-history`,
  getCards: `${API_BASE_URL}/billing/cards`,
  setDefaultCard: `${API_BASE_URL}/cards/set-default`,
  deleteCard: (cardId, userId) => `${API_BASE_URL}/cards/${cardId}/delete/${userId}`,
  watermarkSettings: `${API_BASE_URL}/watermark/image`,
  watermarkEnabled: `${API_BASE_URL}/watermark/enabled`,
  watermarkPreview: `${API_BASE_URL}/watermark/preview`,
  userSubscriptionFirstTime: `${API_BASE_URL}/check/first-time-subscription`,
  promoCodeValidation: `${API_BASE_URL}/promotional-offers/validation`,
  submitFeedback: `${API_BASE_URL}/feedback`,
  updateSubscriptionStatus: `${API_BASE_URL}/update-subscription-status`,
  updateEvent: (eventId) => `${API_BASE_URL}/eventUpdate/${eventId}`,
  deleteEvent: (eventId) => `${API_BASE_URL}/eventdelete/${eventId}`,
  qrCodegenerate: (eventId) => `${API_BASE_URL}/qrcode/event/${eventId}`,
  albumQrCode: (albumId) => `${API_BASE_URL}/qrcode/album/${albumId}`,
  getAlbums: (eventId) => `${API_BASE_URL}/albums/${eventId}`,
  deleteAlbum: (albumId) => `${API_BASE_URL}/deleteAlbum/${albumId}`,
  uploadAlbumImage: (eventId, albumId) => `${API_BASE_URL}/upload/${eventId}/${albumId}/albums`,
  findAlbumImage: (eventId) => `${API_BASE_URL}/find-matching-images/${eventId}`,
  getPresignedUrls: (eventId, albumId) => `${API_BASE_URL}/albums/${eventId}/${albumId}/get-presigned-url`,
  duplicateImageCheck: (albumId) => `${API_BASE_URL}/images/duplicate-check/${albumId}`,
  multipartUpload: (eventId, albumId) => `${API_BASE_URL}/initiate-upload/${eventId}/${albumId}`,

  businessInformation: {
    store: `${API_BASE_URL}/business/store`,
    update: `${API_BASE_URL}/business/update`,
    get: `${API_BASE_URL}/business/get`,
  }
  // userMemoryUsage: `${API_BASE_URL}/user/storage-stats`,
};

export default URLS;
