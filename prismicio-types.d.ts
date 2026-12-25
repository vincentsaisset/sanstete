import type * as prismic from "@prismicio/client";

type Simplify<T> = { [KeyType in keyof T]: T[KeyType] };


type PickContentRelationshipFieldData<
	TRelationship extends prismic.CustomTypeModelFetchCustomTypeLevel1 | prismic.CustomTypeModelFetchCustomTypeLevel2 | prismic.CustomTypeModelFetchGroupLevel1 | prismic.CustomTypeModelFetchGroupLevel2,
	TData extends Record<string, prismic.AnyRegularField | prismic.GroupField | prismic.NestedGroupField | prismic.SliceZone>,
	TLang extends string
> = |
	// Content relationship fields
	{
		[TSubRelationship in Extract<
			TRelationship["fields"][number], prismic.CustomTypeModelFetchContentRelationshipLevel1
		> as TSubRelationship["id"]]:
			ContentRelationshipFieldWithData<TSubRelationship["customtypes"], TLang>;
	} &
	// Group
	{
		[TGroup in Extract<
			TRelationship["fields"][number], prismic.CustomTypeModelFetchGroupLevel1 | prismic.CustomTypeModelFetchGroupLevel2
		> as TGroup["id"]]:
			TData[TGroup["id"]] extends prismic.GroupField<infer TGroupData>
				? prismic.GroupField<PickContentRelationshipFieldData<TGroup, TGroupData, TLang>>
				: never
	} &
	// Other fields
	{
		[TFieldKey in Extract<TRelationship["fields"][number], string>]:
			TFieldKey extends keyof TData ? TData[TFieldKey] : never;
	};

type ContentRelationshipFieldWithData<
	TCustomType extends readonly (prismic.CustomTypeModelFetchCustomTypeLevel1 | string)[] | readonly (prismic.CustomTypeModelFetchCustomTypeLevel2 | string)[],
	TLang extends string = string
> = {
	[ID in Exclude<TCustomType[number], string>["id"]]:
		prismic.ContentRelationshipField<
			ID,
			TLang,
			PickContentRelationshipFieldData<
				Extract<TCustomType[number], { id: ID }>,
				Extract<prismic.Content.AllDocumentTypes, { type: ID }>["data"],
				TLang
			>
		>
}[Exclude<TCustomType[number], string>["id"]];

/**
 * Item in *Accueil → Chiffres*
 */
export interface HomeDocumentDataFiguresItem {
	/**
	 * Chiffre field in *Accueil → Chiffres*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: 6
	 * - **API ID Path**: home.figures[].value
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	value: prismic.KeyTextField;
	
	/**
	 * Première ligne field in *Accueil → Chiffres*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.figures[].line_1
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	line_1: prismic.KeyTextField;
	
	/**
	 * Deuxième ligne field in *Accueil → Chiffres*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.figures[].line_2
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	line_2: prismic.KeyTextField;
}

/**
 * Item in *Accueil → Métiers*
 */
export interface HomeDocumentDataRoleItemsItem {
	/**
	 * Titre field in *Accueil → Métiers*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_items[].title
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	title: prismic.KeyTextField;
	
	/**
	 * Texte field in *Accueil → Métiers*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_items[].text
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	text: prismic.KeyTextField;
}

/**
 * Item in *Accueil → Projets, dans l'ordre d'affichage*
 */
export interface HomeDocumentDataProjectsItem {
	/**
	 * Nom, première ligne field in *Accueil → Projets, dans l'ordre d'affichage*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.projects[].line_1
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	line_1: prismic.KeyTextField;
	
	/**
	 * Nom, deuxième ligne field in *Accueil → Projets, dans l'ordre d'affichage*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.projects[].line_2
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	line_2: prismic.KeyTextField;
	
	/**
	 * Lien field in *Accueil → Projets, dans l'ordre d'affichage*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.projects[].link
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	link: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
	
	/**
	 * Mots-clés, séparés par des virgules field in *Accueil → Projets, dans l'ordre d'affichage*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Film, Netflix, Kickstarter
	 * - **API ID Path**: home.projects[].tags
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	tags: prismic.KeyTextField;
}

/**
 * Content for Accueil documents
 */
interface HomeDocumentData {
	/**
	 * Grand titre en fond field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Défile derrière la section
	 * - **API ID Path**: home.intro_title
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	intro_title: prismic.KeyTextField;
	
	/**
	 * Libellé à gauche de l'écran field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.intro_label
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	intro_label: prismic.KeyTextField;
	
	/**
	 * Texte field in *Accueil*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.intro_text
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	intro_text: prismic.RichTextField;
	
	/**
	 * Photo de fond field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.intro_background
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	intro_background: prismic.ImageField<never>;
	
	/**
	 * Fenêtre qui traverse l'écran (PNG transparent) field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.intro_window_front
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	intro_window_front: prismic.ImageField<never>;
	
	/**
	 * Fenêtre d'arrivée field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.intro_window_back
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	intro_window_back: prismic.ImageField<never>;
	
	/**
	 * Fenêtres de gauche field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.intro_window_left
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	intro_window_left: prismic.ImageField<never>;
	
	/**
	 * Fenêtre de droite field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.intro_window_right
	 * - **Tab**: 1. Ouvrir la voie
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	intro_window_right: prismic.ImageField<never>;/**
	 * Grand titre en fond field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Défile derrière la section
	 * - **API ID Path**: home.success_title
	 * - **Tab**: 2. Chiffres
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	success_title: prismic.KeyTextField;
	
	/**
	 * Libellé à gauche de l'écran field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.success_label
	 * - **Tab**: 2. Chiffres
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	success_label: prismic.KeyTextField;
	
	/**
	 * Texte field in *Accueil*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.success_text
	 * - **Tab**: 2. Chiffres
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	success_text: prismic.RichTextField;
	
	/**
	 * Chiffres field in *Accueil*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.figures[]
	 * - **Tab**: 2. Chiffres
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	figures: prismic.GroupField<Simplify<HomeDocumentDataFiguresItem>>;/**
	 * Grand titre en fond field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Défile derrière la section
	 * - **API ID Path**: home.role_title
	 * - **Tab**: 3. Notre rôle
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	role_title: prismic.KeyTextField;
	
	/**
	 * Libellé à gauche de l'écran field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_label
	 * - **Tab**: 3. Notre rôle
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	role_label: prismic.KeyTextField;
	
	/**
	 * Métiers field in *Accueil*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_items[]
	 * - **Tab**: 3. Notre rôle
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	role_items: prismic.GroupField<Simplify<HomeDocumentDataRoleItemsItem>>;
	
	/**
	 * Photo de fond field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_background
	 * - **Tab**: 3. Notre rôle
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	role_background: prismic.ImageField<never>;
	
	/**
	 * Fenêtre qui traverse l'écran (PNG transparent) field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_window_front
	 * - **Tab**: 3. Notre rôle
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	role_window_front: prismic.ImageField<never>;
	
	/**
	 * Fenêtre d'arrivée field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_window_back
	 * - **Tab**: 3. Notre rôle
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	role_window_back: prismic.ImageField<never>;
	
	/**
	 * Autres fenêtres field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.role_window
	 * - **Tab**: 3. Notre rôle
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	role_window: prismic.ImageField<never>;/**
	 * Grand titre en fond field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Défile derrière la section
	 * - **API ID Path**: home.projects_title
	 * - **Tab**: 4. Projets
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	projects_title: prismic.KeyTextField;
	
	/**
	 * Libellé à gauche de l'écran field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.projects_label
	 * - **Tab**: 4. Projets
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	projects_label: prismic.KeyTextField;
	
	/**
	 * Texte field in *Accueil*
	 *
	 * - **Field Type**: Rich Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.projects_text
	 * - **Tab**: 4. Projets
	 * - **Documentation**: https://prismic.io/docs/fields/rich-text
	 */
	projects_text: prismic.RichTextField;
	
	/**
	 * Projets, dans l'ordre d'affichage field in *Accueil*
	 *
	 * - **Field Type**: Group
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.projects[]
	 * - **Tab**: 4. Projets
	 * - **Documentation**: https://prismic.io/docs/fields/repeatable-group
	 */
	projects: prismic.GroupField<Simplify<HomeDocumentDataProjectsItem>>;/**
	 * Grand titre en fond field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.contact_title
	 * - **Tab**: 5. Contact
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	contact_title: prismic.KeyTextField;
	
	/**
	 * Accroche, première ligne field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.contact_heading_1
	 * - **Tab**: 5. Contact
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	contact_heading_1: prismic.KeyTextField;
	
	/**
	 * Accroche, deuxième ligne field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.contact_heading_2
	 * - **Tab**: 5. Contact
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	contact_heading_2: prismic.KeyTextField;/**
	 * Titre (SEO) field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: Aussi affiché, en défilement, dans l'onglet
	 * - **API ID Path**: home.meta_title
	 * - **Tab**: SEO
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_title: prismic.KeyTextField;
	
	/**
	 * Description (SEO) field in *Accueil*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.meta_description
	 * - **Tab**: SEO
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	meta_description: prismic.KeyTextField;
	
	/**
	 * Image de partage field in *Accueil*
	 *
	 * - **Field Type**: Image
	 * - **Placeholder**: *None*
	 * - **API ID Path**: home.meta_image
	 * - **Tab**: SEO
	 * - **Documentation**: https://prismic.io/docs/fields/image
	 */
	meta_image: prismic.ImageField<never>;
}

/**
 * Accueil document from Prismic
 *
 * - **API ID**: `home`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type HomeDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<HomeDocumentData>, "home", Lang>;

/**
 * Content for Réglages documents
 */
interface SettingsDocumentData {
	/**
	 * Nom du site field in *Réglages*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.site_name
	 * - **Tab**: Site
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	site_name: prismic.KeyTextField;
	
	/**
	 * E-mail de contact field in *Réglages*
	 *
	 * - **Field Type**: Text
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.email
	 * - **Tab**: Site
	 * - **Documentation**: https://prismic.io/docs/fields/text
	 */
	email: prismic.KeyTextField;
	
	/**
	 * LinkedIn field in *Réglages*
	 *
	 * - **Field Type**: Link
	 * - **Placeholder**: *None*
	 * - **API ID Path**: settings.linkedin
	 * - **Tab**: Site
	 * - **Documentation**: https://prismic.io/docs/fields/link
	 */
	linkedin: prismic.LinkField<string, string, unknown, prismic.FieldState, never>;
}

/**
 * Réglages document from Prismic
 *
 * - **API ID**: `settings`
 * - **Repeatable**: `false`
 * - **Documentation**: https://prismic.io/docs/content-modeling
 *
 * @typeParam Lang - Language API ID of the document.
 */
export type SettingsDocument<Lang extends string = string> = prismic.PrismicDocumentWithoutUID<Simplify<SettingsDocumentData>, "settings", Lang>;

export type AllDocumentTypes = HomeDocument | SettingsDocument;

declare module "@prismicio/client" {
	interface CreateClient {
		(repositoryNameOrEndpoint: string, options?: prismic.ClientConfig): prismic.Client<AllDocumentTypes>;
	}
	
	interface CreateWriteClient {
		(repositoryNameOrEndpoint: string, options: prismic.WriteClientConfig): prismic.WriteClient<AllDocumentTypes>;
	}
	
	interface CreateMigration {
		(): prismic.Migration<AllDocumentTypes>;
	}
	
	namespace Content {
		export type {
			HomeDocument,
			HomeDocumentData,
			HomeDocumentDataFiguresItem,
			HomeDocumentDataRoleItemsItem,
			HomeDocumentDataProjectsItem,
			SettingsDocument,
			SettingsDocumentData,
			AllDocumentTypes
		}
	}
}