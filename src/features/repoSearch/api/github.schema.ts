import { z } from 'zod';
import {
    formatCompactNumber,
    formatUpdatedDate,
    getOptimizedAvatarUrl,
} from 'src/shared/utils/formatters';

const RepoOwnerSchema = z.object({
    login: z.string(),
    avatar_url: z
        .string()
        .nullable()
        .catch('')
        .transform((val) => val ?? ''),
    html_url: z
        .string()
        .nullable()
        .catch('')
        .transform((val) => val ?? ''),
});

const RepoLicenseSchema = z
    .object({
        name: z.string(),
    })
    .nullable()
    .catch(null);

export const RepositorySchema = z
    .object({
        id: z.number(),
        name: z.string(),
        full_name: z.string(),
        description: z.string().nullable().catch(null),
        html_url: z.string().catch(''),
        stargazers_count: z.number().nullable().catch(0).transform((v) => v ?? 0),
        forks_count: z.number().nullable().catch(0).transform((v) => v ?? 0),
        open_issues_count: z.number().nullable().catch(0).transform((v) => v ?? 0),
        language: z.string().nullable().catch(null),
        updated_at: z.string().catch(''),
        topics: z
            .array(z.string())
            .nullable()
            .catch([])
            .transform((val) => val ?? []),
        owner: RepoOwnerSchema,
        license: RepoLicenseSchema,
    })
    .transform((raw) => ({
        ...raw,
        formattedStars: formatCompactNumber(raw.stargazers_count),
        formattedForks: formatCompactNumber(raw.forks_count),
        formattedIssues: formatCompactNumber(raw.open_issues_count),
        formattedUpdatedAt: formatUpdatedDate(raw.updated_at),
        optimizedAvatarUrl: getOptimizedAvatarUrl(raw.owner.avatar_url, 96),
    }));

export const SearchRepositoriesResponseSchema = z.object({
    total_count: z.number(),
    incomplete_results: z.boolean().default(false),
    items: z.array(z.unknown()).transform((items, ctx) => {
        const valid = items.flatMap((item) => {
            const parsed = RepositorySchema.safeParse(item);
            if (!parsed.success) {
                if (__DEV__) {
                    console.warn('[GithubSchema] Dropped malformed repository item:', parsed.error.issues);
                }
                return [];
            }
            return [parsed.data];
        });

        if (items.length > 0 && valid.length === 0) {
            ctx.addIssue({
                code: 'custom',
                message: 'All repository items are malformed',
            });
        }

        return valid;
    }),
});

export type Repository = z.infer<typeof RepositorySchema>;
export type SearchRepositoriesResponse = z.infer<typeof SearchRepositoriesResponseSchema>;
