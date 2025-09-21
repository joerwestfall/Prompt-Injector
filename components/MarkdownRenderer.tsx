import React, { useMemo } from 'react';
import CodeBlock from './CodeBlock';

interface MarkdownRendererProps {
    markdownContent: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ markdownContent }) => {

    const parsedContent = useMemo(() => {
        if (!markdownContent) return [];
        
        // Split by ``` blocks, keeping the delimiter
        const parts = markdownContent.split(/(```[\s\S]*?```)/g);
        
        return parts.map((part) => {
          if (!part) return null;
          // Check if the part is a code block
          const codeBlockMatch = part.match(/^```(\w*)\n?([\s\S]*?)```$/);
          if (codeBlockMatch) {
            const content = codeBlockMatch[2] || '';
            // Don't render empty code blocks
            if (!content.trim()) return null;
            return {
              type: 'code',
              language: codeBlockMatch[1] || 'plaintext',
              content: content,
            };
          } else {
             if (!part.trim()) return null;
            return {
              type: 'text',
              content: part,
            };
          }
        }).filter((p): p is NonNullable<typeof p> => p !== null);
      }, [markdownContent]);

    return (
        <>
            {parsedContent.map((part, index) => {
                if (part.type === 'code') {
                    return <CodeBlock key={index} language={part.language} code={part.content} />;
                }
                // For text parts, we render with a class that respects newlines and spaces
                return <span key={index} className="whitespace-pre-wrap">{part.content}</span>;
            })}
        </>
    );
};

export default MarkdownRenderer;
