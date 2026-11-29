import { SERVER } from "./constants.ts";
import { RatingsService } from "./classes/ratings.service.ts";
import { UserService } from "./classes/user.service.ts";
import { type Rating } from "./interfaces/rating.ts";
import { type User } from "./interfaces/user.ts";
import {
  initAuthenticatedPage,
  formatStars,
  getErrorMessage,
} from "./utils.ts";

initAuthenticatedPage();

const ratingsService = new RatingsService();
const userService = new UserService();
const id = new URLSearchParams(location.search).get("id");
const userId = id ? Number(id) : undefined;

const averageFormat = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 1,
});

const userLink = document.getElementById("userLink") as HTMLAnchorElement;
const userPhoto = document.getElementById("userPhoto") as HTMLImageElement;
const userName = document.getElementById("userName") as HTMLHeadingElement;
const averageStars = document.getElementById("averageStars") as HTMLSpanElement;
const ratingsSummary = document.getElementById(
  "ratingsSummary"
) as HTMLSpanElement;
const noRatings = document.getElementById("noRatings") as HTMLDivElement;
const ratingsContainer = document.getElementById(
  "ratingsContainer"
) as HTMLDivElement;
const ratingTemplate = document.getElementById(
  "ratingTemplate"
) as HTMLTemplateElement;

Promise.all([userService.getProfile(userId), ratingsService.getByUser(userId)])
  .then(([user, ratings]) => {
    showUser(user, ratings);
    showRatings(ratings);
  })
  .catch(error =>
    alert(getErrorMessage(error, "No se han podido cargar las valoraciones"))
  );

/**
 * Muestra la cabecera con el usuario y la media de sus valoraciones.
 */
function showUser(user: User, ratings: Rating[]): void {
  userLink.href = `profile.html?id=${user.id}`;
  userPhoto.src = user.photo;
  userPhoto.alt = user.name;
  userName.textContent = user.name;

  const total = ratings.length;
  const average = total
    ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / total
    : 0;

  averageStars.textContent = formatStars(Math.round(average));
  ratingsSummary.textContent = `${averageFormat.format(average)} / 5 (${total} ${total === 1 ? "review" : "reviews"})`;
}

function showRatings(ratings: Rating[]): void {
  noRatings.classList.toggle("d-none", ratings.length > 0);
  ratingsContainer.replaceChildren(...ratings.map(createRatingCard));
}

function createRatingCard(rating: Rating): HTMLDivElement {
  const card = ratingTemplate.content.firstElementChild?.cloneNode(
    true
  ) as HTMLDivElement;

  (card.querySelector(".rating-user") as HTMLAnchorElement).href =
    `profile.html?id=${rating.user.id}`;
  const photo = card.querySelector(".rating-photo") as HTMLImageElement;
  photo.src = new URL(rating.user.photo, SERVER).href;
  photo.alt = rating.user.name;
  (card.querySelector(".rating-name") as HTMLSpanElement).textContent =
    rating.user.name;

  (card.querySelector(".rating-stars") as HTMLSpanElement).textContent =
    formatStars(rating.rating);
  (card.querySelector(".rating-score") as HTMLSpanElement).textContent =
    `${rating.rating} / 5`;
  (card.querySelector(".rating-comment") as HTMLParagraphElement).textContent =
    `"${rating.comment}"`;

  const productLink = card.querySelector(
    ".rating-product"
  ) as HTMLAnchorElement;
  productLink.href = `product-detail.html?id=${rating.product.id}`;
  productLink.textContent = rating.product.title;

  return card;
}
