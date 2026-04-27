import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import type { AddXpBody, Cat, CatStats, CreateCatBody, EndSessionBody, GameSession, GenerateTileBody, GetTilesParams, HealthStatus, StartSessionBody, Tile, UpdateCatBody } from "./api.schemas";
import { customFetch } from "../custom-fetch";
import type { ErrorType, BodyType } from "../custom-fetch";
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
/**
 * Returns server health status
 * @summary Health check
 */
export declare const getHealthCheckUrl: () => string;
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Create a new cat profile
 */
export declare const getCreateCatUrl: () => string;
export declare const createCat: (createCatBody: CreateCatBody, options?: RequestInit) => Promise<Cat>;
export declare const getCreateCatMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createCat>>, TError, {
        data: BodyType<CreateCatBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createCat>>, TError, {
    data: BodyType<CreateCatBody>;
}, TContext>;
export type CreateCatMutationResult = NonNullable<Awaited<ReturnType<typeof createCat>>>;
export type CreateCatMutationBody = BodyType<CreateCatBody>;
export type CreateCatMutationError = ErrorType<unknown>;
/**
 * @summary Create a new cat profile
 */
export declare const useCreateCat: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createCat>>, TError, {
        data: BodyType<CreateCatBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createCat>>, TError, {
    data: BodyType<CreateCatBody>;
}, TContext>;
/**
 * @summary Get cat by ID
 */
export declare const getGetCatUrl: (id: number) => string;
export declare const getCat: (id: number, options?: RequestInit) => Promise<Cat>;
export declare const getGetCatQueryKey: (id: number) => readonly [`/api/cats/${number}`];
export declare const getGetCatQueryOptions: <TData = Awaited<ReturnType<typeof getCat>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCat>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCat>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCatQueryResult = NonNullable<Awaited<ReturnType<typeof getCat>>>;
export type GetCatQueryError = ErrorType<void>;
/**
 * @summary Get cat by ID
 */
export declare function useGetCat<TData = Awaited<ReturnType<typeof getCat>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCat>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Update cat profile
 */
export declare const getUpdateCatUrl: (id: number) => string;
export declare const updateCat: (id: number, updateCatBody: UpdateCatBody, options?: RequestInit) => Promise<Cat>;
export declare const getUpdateCatMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateCat>>, TError, {
        id: number;
        data: BodyType<UpdateCatBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateCat>>, TError, {
    id: number;
    data: BodyType<UpdateCatBody>;
}, TContext>;
export type UpdateCatMutationResult = NonNullable<Awaited<ReturnType<typeof updateCat>>>;
export type UpdateCatMutationBody = BodyType<UpdateCatBody>;
export type UpdateCatMutationError = ErrorType<unknown>;
/**
 * @summary Update cat profile
 */
export declare const useUpdateCat: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateCat>>, TError, {
        id: number;
        data: BodyType<UpdateCatBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateCat>>, TError, {
    id: number;
    data: BodyType<UpdateCatBody>;
}, TContext>;
/**
 * @summary Add XP to a cat
 */
export declare const getAddXpUrl: (id: number) => string;
export declare const addXp: (id: number, addXpBody: AddXpBody, options?: RequestInit) => Promise<Cat>;
export declare const getAddXpMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof addXp>>, TError, {
        id: number;
        data: BodyType<AddXpBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof addXp>>, TError, {
    id: number;
    data: BodyType<AddXpBody>;
}, TContext>;
export type AddXpMutationResult = NonNullable<Awaited<ReturnType<typeof addXp>>>;
export type AddXpMutationBody = BodyType<AddXpBody>;
export type AddXpMutationError = ErrorType<unknown>;
/**
 * @summary Add XP to a cat
 */
export declare const useAddXp: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof addXp>>, TError, {
        id: number;
        data: BodyType<AddXpBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof addXp>>, TError, {
    id: number;
    data: BodyType<AddXpBody>;
}, TContext>;
/**
 * @summary Get tiles in a bounding box
 */
export declare const getGetTilesUrl: (params: GetTilesParams) => string;
export declare const getTiles: (params: GetTilesParams, options?: RequestInit) => Promise<Tile[]>;
export declare const getGetTilesQueryKey: (params?: GetTilesParams) => readonly ["/api/tiles", ...GetTilesParams[]];
export declare const getGetTilesQueryOptions: <TData = Awaited<ReturnType<typeof getTiles>>, TError = ErrorType<unknown>>(params: GetTilesParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTiles>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getTiles>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetTilesQueryResult = NonNullable<Awaited<ReturnType<typeof getTiles>>>;
export type GetTilesQueryError = ErrorType<unknown>;
/**
 * @summary Get tiles in a bounding box
 */
export declare function useGetTiles<TData = Awaited<ReturnType<typeof getTiles>>, TError = ErrorType<unknown>>(params: GetTilesParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTiles>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Generate a new tile at given coordinates
 */
export declare const getGenerateTileUrl: () => string;
export declare const generateTile: (generateTileBody: GenerateTileBody, options?: RequestInit) => Promise<Tile>;
export declare const getGenerateTileMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof generateTile>>, TError, {
        data: BodyType<GenerateTileBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof generateTile>>, TError, {
    data: BodyType<GenerateTileBody>;
}, TContext>;
export type GenerateTileMutationResult = NonNullable<Awaited<ReturnType<typeof generateTile>>>;
export type GenerateTileMutationBody = BodyType<GenerateTileBody>;
export type GenerateTileMutationError = ErrorType<unknown>;
/**
 * @summary Generate a new tile at given coordinates
 */
export declare const useGenerateTile: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof generateTile>>, TError, {
        data: BodyType<GenerateTileBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof generateTile>>, TError, {
    data: BodyType<GenerateTileBody>;
}, TContext>;
/**
 * @summary Start a new game session
 */
export declare const getStartSessionUrl: () => string;
export declare const startSession: (startSessionBody: StartSessionBody, options?: RequestInit) => Promise<GameSession>;
export declare const getStartSessionMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof startSession>>, TError, {
        data: BodyType<StartSessionBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof startSession>>, TError, {
    data: BodyType<StartSessionBody>;
}, TContext>;
export type StartSessionMutationResult = NonNullable<Awaited<ReturnType<typeof startSession>>>;
export type StartSessionMutationBody = BodyType<StartSessionBody>;
export type StartSessionMutationError = ErrorType<unknown>;
/**
 * @summary Start a new game session
 */
export declare const useStartSession: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof startSession>>, TError, {
        data: BodyType<StartSessionBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof startSession>>, TError, {
    data: BodyType<StartSessionBody>;
}, TContext>;
/**
 * @summary Get session details
 */
export declare const getGetSessionUrl: (id: number) => string;
export declare const getSession: (id: number, options?: RequestInit) => Promise<GameSession>;
export declare const getGetSessionQueryKey: (id: number) => readonly [`/api/sessions/${number}`];
export declare const getGetSessionQueryOptions: <TData = Awaited<ReturnType<typeof getSession>>, TError = ErrorType<unknown>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getSession>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getSession>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetSessionQueryResult = NonNullable<Awaited<ReturnType<typeof getSession>>>;
export type GetSessionQueryError = ErrorType<unknown>;
/**
 * @summary Get session details
 */
export declare function useGetSession<TData = Awaited<ReturnType<typeof getSession>>, TError = ErrorType<unknown>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getSession>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary End a game session
 */
export declare const getEndSessionUrl: (id: number) => string;
export declare const endSession: (id: number, endSessionBody: EndSessionBody, options?: RequestInit) => Promise<GameSession>;
export declare const getEndSessionMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof endSession>>, TError, {
        id: number;
        data: BodyType<EndSessionBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof endSession>>, TError, {
    id: number;
    data: BodyType<EndSessionBody>;
}, TContext>;
export type EndSessionMutationResult = NonNullable<Awaited<ReturnType<typeof endSession>>>;
export type EndSessionMutationBody = BodyType<EndSessionBody>;
export type EndSessionMutationError = ErrorType<unknown>;
/**
 * @summary End a game session
 */
export declare const useEndSession: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof endSession>>, TError, {
        id: number;
        data: BodyType<EndSessionBody>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof endSession>>, TError, {
    id: number;
    data: BodyType<EndSessionBody>;
}, TContext>;
/**
 * @summary Recover a lost cat
 */
export declare const getRecoverCatUrl: (id: number) => string;
export declare const recoverCat: (id: number, options?: RequestInit) => Promise<GameSession>;
export declare const getRecoverCatMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof recoverCat>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof recoverCat>>, TError, {
    id: number;
}, TContext>;
export type RecoverCatMutationResult = NonNullable<Awaited<ReturnType<typeof recoverCat>>>;
export type RecoverCatMutationError = ErrorType<unknown>;
/**
 * @summary Recover a lost cat
 */
export declare const useRecoverCat: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof recoverCat>>, TError, {
        id: number;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof recoverCat>>, TError, {
    id: number;
}, TContext>;
/**
 * @summary Get cat stats summary
 */
export declare const getGetCatStatsUrl: (catId: number) => string;
export declare const getCatStats: (catId: number, options?: RequestInit) => Promise<CatStats>;
export declare const getGetCatStatsQueryKey: (catId: number) => readonly [`/api/stats/${number}`];
export declare const getGetCatStatsQueryOptions: <TData = Awaited<ReturnType<typeof getCatStats>>, TError = ErrorType<unknown>>(catId: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCatStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCatStats>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCatStatsQueryResult = NonNullable<Awaited<ReturnType<typeof getCatStats>>>;
export type GetCatStatsQueryError = ErrorType<unknown>;
/**
 * @summary Get cat stats summary
 */
export declare function useGetCatStats<TData = Awaited<ReturnType<typeof getCatStats>>, TError = ErrorType<unknown>>(catId: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCatStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export {};
//# sourceMappingURL=api.d.ts.map