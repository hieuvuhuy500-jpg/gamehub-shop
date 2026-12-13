const crypto = require("node:crypto");

const CUSTOMER_AVATARS = Object.freeze([
  "https://i.pinimg.com/736x/4b/d6/a4/4bd6a4ae7e62e3256a49280a72207668.jpg",
  "https://i.pinimg.com/736x/69/c3/c1/69c3c103df9d23646ba3565ec50f9b0a.jpg",
  "https://i.pinimg.com/736x/13/5a/f6/135af6b186d644d5f47769dc509924dc.jpg",
  "https://i.pinimg.com/736x/ba/08/20/ba0820d88209cbf98d42f63f05a22757.jpg",
  "https://i.pinimg.com/736x/bc/7d/92/bc7d927dd17df8ee400534f89c00956a.jpg",
  "https://i.pinimg.com/736x/5c/d1/5a/5cd15aefa32f6da40fc65acc1522c638.jpg"
]);

const ADMIN_AVATAR = "https://i.pinimg.com/736x/ad/bb/f8/adbbf898096cc2eb2258118f78f6107a.jpg";

const randomCustomerAvatar = () => CUSTOMER_AVATARS[crypto.randomInt(CUSTOMER_AVATARS.length)];

module.exports = { ADMIN_AVATAR, CUSTOMER_AVATARS, randomCustomerAvatar };
