import ContentItem from './contentitem';
import { ContentItemProps, LayoutItemProps } from './content.types';

const LayoutItem = ({ content, style, as, className, customType }: LayoutItemProps) => {
    if (!content) return <div>Loading</div>;

    const itemprops: ContentItemProps = {
        ...content,
        id: content.contentid,
        style: style,
        className: className,
    }
    if (as) {
        itemprops.as = as;
    }

    if (!content.contentid) {
        return customType ? customType(content) : null;
    }

    return (
        <ContentItem {...itemprops} />
    );
}

export default LayoutItem;