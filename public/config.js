const ENV = {
  mode: "production" // ini yang nanti beda di staging
};

const CONFIG = {
  production: {
    gamesData: "/data/games.json"
  },
  staging: {
    gamesData: "/data/games-test.json"
  }
};

function getConfig() {
  return CONFIG[ENV.mode];
}