import React from 'react';
import PropTypes from 'prop-types';

const DocumentationLink = ({slug, site, children}) => (
    <a
        href={`${site === 'nitrobolt' ? 'https://docs.nitrobolt.org' : 'https://docs.turbowarp.org'}/${slug}`}
        target="_blank"
        rel="noopener noreferrer"
    >
        {children}
    </a>
);
DocumentationLink.propTypes = {
    slug: PropTypes.string,
    site: PropTypes.oneOf(['nitrobolt', 'turbowarp']),
    children: PropTypes.node
};
DocumentationLink.defaultProps = {
    site: 'turbowarp'
};

export default DocumentationLink;
