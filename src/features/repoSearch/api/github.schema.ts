import { z } from 'zod';

const RepoOwnerSchema = z.object({
    login: z.string(),
    avatar_url: z.string(),
    html_url: z.string(),
});

const RepoLicenseSchema = z
    .object({
        name: z.string(),
    })
    .nullable();

export const RepositorySchema = z.object({
    id: z.number(),
    name: z.string(),
    full_name: z.string(),
    description: z.string().nullable(),
    html_url: z.string(),
    stargazers_count: z.number(),
    forks_count: z.number(),
    open_issues_count: z.number(),
    language: z.string().nullable(),
    updated_at: z.string(),
    topics: z.array(z.string()).default([]),
    owner: RepoOwnerSchema,
    license: RepoLicenseSchema,
});

export const SearchRepositoriesResponseSchema = z.object({
    total_count: z.number(),
    incomplete_results: z.boolean(),
    items: z.array(RepositorySchema),
});

export type Repository = z.infer<typeof RepositorySchema>;
export type SearchRepositoriesResponse = z.infer<typeof SearchRepositoriesResponseSchema>;
