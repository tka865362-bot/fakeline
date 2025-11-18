import { MESSAGE_TYPE, MESSAGE_VARIANT } from '@/constants';
import useLineStore from '@/stores/line';
import { track } from '@/utils/tracking';
import {
    Avatar,
    Button,
    Drawer,
    DrawerBody,
    DrawerContent,
    useDisclosure,
} from '@heroui/react';
import moment from 'moment';
import { useTranslation } from 'next-i18next';
import { isMobile } from 'react-device-detect';
import { FaEye } from 'react-icons/fa';
import { IoTrashBinOutline } from 'react-icons/io5';

const MessageBubble = ({ msg, provided }) => {
    const { t } = useTranslation();
    const store = useLineStore((state) => state);
    const {
        isOpen: isDrawerOpen,
        onOpenChange: onDrawerOpenChange,
        onOpen: onDrawerOpen,
    } = useDisclosure();
    const { messages, setMessages, setPlayer } = store;

    const handleDeleteMsg = (message) => {
        const nextMessages = messages.filter((_msg) => {
            if (message.id !== _msg.id) {
                return _msg;
            }
        });
        setMessages(nextMessages);
        track('event', 'delete_message', {
            event_category: 'edit',
            event_label: '刪除訊息',
        });
    };

    const handleRead = (message) => {
        const targetIdx = messages.findIndex((_msg) => _msg.id === message.id);
        const nextMessages = [...messages];
        nextMessages[targetIdx].read = !messages[targetIdx].read;
        setMessages(nextMessages);
        track('event', 'read_message', {
            event_category: 'edit',
            event_label: '已讀訊息',
        });
    };

    const handleTimeChange = (e, message) => {
        const { value } = e.target;
        const formatDate = moment(value).format('YYYY-MM-DD HH:mm:ss');

        const targetIdx = messages.findIndex((_msg) => _msg.id === message.id);
        const nextMessages = [...messages];

        nextMessages[targetIdx].time = new Date(formatDate);
        setMessages(nextMessages);
        track('event', 'change_message_time', {
            event_category: 'edit',
            event_label: '更改訊息時間',
        });
    };

    const renderEditingContent = (type) => (
        <div className="flex flex-col gap-y-4 p-4">
            <div className="flex items-center justify-between">
                <div className="flex gap-x-3">
                    <Button
                        color="danger"
                        isIconOnly
                        size="sm"
                        onPress={() => {
                            handleDeleteMsg(msg);
                        }}
                        className="hover:opacity-80"
                    >
                        <IoTrashBinOutline className="h-4 w-4" />
                    </Button>
                    {type === MESSAGE_TYPE.sender ? (
                        <Button
                            color="secondary"
                            isIconOnly
                            size="sm"
                            onPress={() => {
                                handleRead(msg);
                            }}
                            className="hover:opacity-80"
                        >
                            <FaEye className="h-4 w-4" />
                        </Button>
                    ) : null}
                </div>
            </div>
            <div className="flex flex-col gap-y-2">
                <label className="text-sm font-medium text-gray-700">
                    {t('line_message_body_edit_time')}
                </label>
                <input
                    type="datetime-local"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm shadow-sm transition duration-150 ease-in-out focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={moment(msg.time).format('YYYY-MM-DD HH:mm:ss')}
                    min="2000-01-01T00:00"
                    max="2099-12-31T23:59"
                    step="1"
                    onChange={(e) => {
                        handleTimeChange(e, msg);
                    }}
                />
            </div>
        </div>
    );

    const drawerElem = (
        <Drawer
            size="sm"
            placement={isMobile ? 'top' : 'right'}
            isOpen={isDrawerOpen}
            onOpenChange={onDrawerOpenChange}
            className="mx-6 px-2 py-4"
        >
            <DrawerContent>
                <DrawerBody>{renderEditingContent(msg.type)}</DrawerBody>
            </DrawerContent>
        </Drawer>
    );

    if (msg.type === MESSAGE_TYPE.sender) {
        return (
            <div>
                {drawerElem}
                {msg.type === MESSAGE_TYPE.sender && (
                    <div
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        ref={provided.innerRef}
                        className="mb-2 flex w-full cursor-pointer justify-end hover:opacity-80"
                        onClick={() => {
                            onDrawerOpen();
                            setPlayer(msg.data.player);
                        }}
                    >
                        <div className="mr-1 flex flex-col items-end gap-y-1 self-end text-[10px] tracking-wide text-[#46556b]">
                            <small>
                                {msg.read ? t('line_message_body_read') : ''}
                            </small>
                            <small>{moment(msg.time).format('HH:mm')}</small>
                        </div>

                        {msg.variant === MESSAGE_VARIANT.text && (
                            <div className="message relative  max-w-[180px] break-words rounded-[13px] bg-[#aed589] px-3 py-2 text-sm text-[#000]">
                                {msg.message}
                            </div>
                        )}
                        {msg.variant === MESSAGE_VARIANT.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={msg.message}
                                className="relative w-full max-w-[180px] rounded-[13px]  object-cover text-sm"
                                alt="sender upload image"
                            />
                        )}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div>
            {drawerElem}
            {msg.type === MESSAGE_TYPE.receiver && (
                <div
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    ref={provided.innerRef}
                    className="receiver mb-2 flex cursor-pointer self-start hover:opacity-80"
                    onClick={() => {
                        onDrawerOpen();
                        setPlayer(msg.data.player);
                    }}
                >
                    <Avatar
                        size="sm"
                        ImgComponent={() => {
                            return (
                                <img
                                    src={msg.data.player.avatar}
                                    alt="receiver-avatar"
                                />
                            );
                        }}
                        alt="receiver-avatar"
                        className="mr-2"
                        src={msg.data.player.avatar || '/100x100.png'}
                    />
                    <div className="max-w-[180px]">
                        <div className="mb-0.5 text-xs">
                            {msg.data.player.name}
                        </div>
                        {msg.variant === MESSAGE_VARIANT.text && (
                            <div className="relative w-full  break-words rounded-[13px] bg-[#ffffff] px-3 py-2 text-sm text-[#000]">
                                {msg.message}
                            </div>
                        )}
                        {msg.variant === MESSAGE_VARIANT.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={msg.message}
                                className="relative w-full max-w-[180px] rounded-[13px]  object-cover text-sm "
                                alt="receiver upload image"
                            />
                        )}
                    </div>
                    <div className="ml-1 self-end  text-[10px] tracking-wide text-[#46556b]">
                        <small className="time">
                            {moment(msg.time).format('HH:mm')}
                        </small>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MessageBubble;
