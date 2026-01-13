interface AnnouncementBarProps {
    config: {
        backgroundColor?: string;
        textColor?: string;
        text?: string;
        fontSize?: string;
        textTransform?: string;
        letterSpacing?: string;
    };
}

export default function AnnouncementBar({ config }: AnnouncementBarProps) {
    const {
        backgroundColor = '#000000',
        textColor = '#ffffff',
        text = '',
        fontSize = 'xs',
        textTransform = 'uppercase',
        letterSpacing = 'widest',
    } = config;

    if (!text) return null;

    return (
        <div
            className={`py-2 text-center text-${fontSize} tracking-${letterSpacing} ${textTransform}`}
            style={{ backgroundColor, color: textColor }}
        >
            <p>{text}</p>
        </div>
    );
}
