import { MetaTagsModel } from 'models';

export const defaultMetaTags: MetaTagsModel = {
	title: 'Parallel Beam',
	description: 'Meta description',
	keywords: 'meta keywords',
	image: `${process.env.HOST}/images/meta/general.png`,
	url: `${process.env.HOST}`
};
