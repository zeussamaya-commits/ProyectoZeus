import { SERVER } from "../constants.ts";
import { Http } from "./http.ts";
import { type Rating, type RatingInsert } from "../interfaces/rating.ts";
import {
  type RatingsResponse,
  type SingleRatingResponse,
} from "../interfaces/responses.ts";

export class RatingsService {
  #http = new Http();

  async getByUser(id?: number): Promise<Rating[]> {
    const url = id
      ? `${SERVER}/ratings/user/${id}`
      : `${SERVER}/ratings/user/me`;
    const resp = await this.#http.get<RatingsResponse>(url);
    return resp.ratings;
  }

  async post(rating: RatingInsert): Promise<void> {
    await this.#http.post<SingleRatingResponse, RatingInsert>(
      `${SERVER}/ratings`,
      rating
    );
  }
}
