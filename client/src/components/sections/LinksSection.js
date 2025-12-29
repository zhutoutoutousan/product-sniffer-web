import React, { useState } from 'react';
import './Section.css';

function LinksSection({ report }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredLinks, setFilteredLinks] = useState(report.links.items);

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    if (term) {
      setFilteredLinks(
        report.links.items.filter(link =>
          link.url.toLowerCase().includes(term) ||
          link.text.toLowerCase().includes(term)
        )
      );
    } else {
      setFilteredLinks(report.links.items);
    }
  };

  return (
    <div className="section">
      <div className="section-header">
        <h3>Links ({report.links.unique} unique out of {report.links.total} total)</h3>
        <input
          type="text"
          placeholder="Search links..."
          value={searchTerm}
          onChange={handleSearch}
          className="search-input"
        />
      </div>

      <div className="links-list">
        {filteredLinks.length === 0 ? (
          <div className="empty-state">No links found</div>
        ) : (
          filteredLinks.map((link, index) => (
            <div key={index} className="link-item">
              <div className="link-url">
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.url}
                </a>
              </div>
              {link.text && (
                <div className="link-text">{link.text}</div>
              )}
              {link.title && (
                <div className="link-title">Title: {link.title}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default LinksSection;

