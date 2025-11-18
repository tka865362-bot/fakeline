import useLineStore from '@/stores/line';
import { track } from '@/utils/tracking';
import clsx from 'clsx';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { isMobile } from 'react-device-detect';
import MessageBubble from './MessageBubble';

export const LineMessage = () => {
    const store = useLineStore((state) => state);
    const [canMount, setIsCanMount] = useState(false);
    const { messages, setMessages } = store;
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        setIsCanMount(true);
    }, []);

    if (!canMount) {
        return null;
    }

    const handleDragStart = () => {
        setIsDragging(true);
        track('event', 'drag_message', {
            event_category: 'edit',
            event_label: '拖拉訊息',
        });
    };

    const handleDragEnd = (e) => {
        setIsDragging(false);

        const { source, destination } = e;

        if (!source?.droppableId || !destination?.droppableId) {
            return;
        }

        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) {
            return;
        }

        const nextMessages = [...messages];

        nextMessages[source.index].time =
            source.index >= destination.index
                ? moment(nextMessages[destination.index].time)
                      .add(-1, 'second')
                      .toDate()
                : moment(nextMessages[destination.index].time)
                      .add(1, 'second')
                      .toDate();

        setMessages(nextMessages);
    };

    return (
        <DragDropContext
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <Droppable droppableId="droppable-id">
                {(provided) => (
                    <div
                        id="message-container"
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={clsx([
                            'min-height-[420px] relative flex h-[420px] w-auto  flex-col overflow-auto bg-[#8CABD9] p-1 pb-6 scrollbar-hide',
                            {
                                'bg-orange-200': isDragging,
                                'opacity-70': isDragging,
                            },
                        ])}
                    >
                        {messages
                            .sort((a, b) => moment(a.time).diff(moment(b.time)))
                            .map((msg, idx) => (
                                <Draggable
                                    isDragDisabled={isMobile}
                                    key={msg.id}
                                    draggableId={msg.id}
                                    index={idx}
                                >
                                    {(provided) => (
                                        <MessageBubble
                                            msg={msg}
                                            provided={provided}
                                        />
                                    )}
                                </Draggable>
                            ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </DragDropContext>
    );
};
