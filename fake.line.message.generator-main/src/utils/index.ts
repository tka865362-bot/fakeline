function formatUnReadMessageCount(count: number) {
    return count > 99 ? '99+' : `${count}`;
}

export { formatUnReadMessageCount };
