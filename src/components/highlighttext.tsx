import React from 'react';

type HighlightTextProps = {
  text: string;
  terms?: Record<string, string>;
};

const HighlightText = ({
  text,
  terms = { "juzt.dance": "juztdance", article: "text-primary" },
}: HighlightTextProps) => {
  const highlightTerms = (text: string, terms: Record<string, string>) => {
    // Sort terms by length in descending order to avoid partial matches
    const sortedTerms = Object.keys(terms).sort((a, b) => b.length - a.length);

    // Create a regex pattern for all terms
    const pattern = new RegExp(`(${sortedTerms.join('|')})`, 'gi');

    // Split the text by the pattern and map each part
    return text.split(pattern).map((part, index) => {
      // Check if the part matches any term and apply the appropriate class
      const term = sortedTerms.find(t => t.toLowerCase() === part.toLowerCase());
      return term ? (
        <span key={`${term}-${index}`} className={terms[term]}>
          {part}
        </span>
      ) : (
        part
      );
    });
  };

  const formattedText = highlightTerms(text, terms);

  return <>{formattedText}</>;
};

export default HighlightText;
