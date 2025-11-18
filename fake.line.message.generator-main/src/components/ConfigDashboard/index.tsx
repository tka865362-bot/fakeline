import { MESSAGE_TYPE } from '@/constants';
import useLineStore from '@/stores/line';
import { formatUnReadMessageCount } from '@/utils';
import {
    Avatar,
    Button,
    CardFooter,
    Drawer,
    DrawerContent,
    DrawerHeader,
    Slider,
    Tab,
    Tabs,
    useDisclosure,
} from '@heroui/react';
import { useTranslation } from 'next-i18next';
import { isMobile } from 'react-device-detect';
import { FiSettings } from 'react-icons/fi';

function Player() {
    const { player, setPlayer } = useLineStore((state) => state);
    return (
        <div>
            <input
                id="avatar"
                type="file"
                className="hidden"
                onInput={(e) => {
                    const { files } = e.target as HTMLInputElement;
                    const [file] = files;
                    const nextPlayer = {
                        ...player,
                        avatar: URL.createObjectURL(file),
                    };
                    setPlayer(nextPlayer);
                }}
            />
            <Avatar
                size="lg"
                as="label"
                htmlFor="avatar"
                isBordered
                className="cursor-pointer text-[#ffffff]"
                ImgComponent={(props) => <img {...props} alt="avatar" />}
                color={
                    player.type === MESSAGE_TYPE.sender ? 'success' : 'default'
                }
                src={player.avatar}
            />
        </div>
    );
}
interface FieldProps {
    label?: string;
    children: React.ReactNode;
}

function Field({ label, children }: FieldProps) {
    return (
        <div className="flex flex-col gap-y-2">
            {label && <div className="text-sm text-gray-500">{label}</div>}
            <div className="rounded-lg bg-white p-4 shadow-lg">{children}</div>
        </div>
    );
}

function ConfigurationDashBoard() {
    const { t } = useTranslation();
    const store = useLineStore((state) => state);
    const { channel, setChannel } = store;
    const { player, setPlayer } = store;
    return (
        <div className="flex w-full flex-col gap-y-6 rounded-xl p-6">
            <div className="flex flex-col gap-y-6">
                <div className="flex items-center justify-end">
                    <Player />
                </div>
                <Field label={t('line_config_dashboard_player')}>
                    <input
                        value={player.name}
                        type="text"
                        className="size-full text-sm"
                        onChange={(e) => {
                            const nextPlayer = {
                                ...player,
                                name: e.target.value,
                            };
                            setPlayer(nextPlayer);
                        }}
                    />
                </Field>
                <Field label={t('line_message_header_unread_message_count')}>
                    <div className="flex items-center gap-x-4">
                        <div className="flex-1">
                            <Slider
                                size="sm"
                                step={1}
                                color="success"
                                maxValue={100}
                                minValue={0}
                                hideValue
                                value={channel.unReadCount}
                                onChange={(val) => {
                                    const nextChannel = {
                                        ...channel,
                                        unReadCount: val as number,
                                    };
                                    setChannel(nextChannel);
                                }}
                            />
                        </div>
                        <div className="w-12 text-center text-sm text-gray-600">
                            {formatUnReadMessageCount(channel.unReadCount)}
                        </div>
                    </div>
                </Field>
            </div>
        </div>
    );
}

function ConfigDashboard() {
    const { t } = useTranslation();
    const store = useLineStore((state) => state);
    const { player, setPlayer } = store;
    const {
        isOpen: isDrawerOpen,
        onOpenChange: onDrawerOpenChange,
        onOpen: onDrawerOpen,
    } = useDisclosure();

    return (
        <CardFooter className="flex min-h-[100px] flex-col items-start gap-y-2">
            <div className="flex w-full flex-row items-center justify-around gap-2 px-2">
                <div className="flex items-center">
                    <div className="flex items-center gap-x-3">
                        <Player />
                        <div className="flex flex-col gap-y-1">
                            <input
                                value={player.name}
                                type="text"
                                className="text-sm"
                                onChange={(e) => {
                                    const nextPlayer = {
                                        ...player,
                                        name: e.target.value,
                                    };
                                    setPlayer(nextPlayer);
                                }}
                            />
                            <Tabs
                                size="sm"
                                color="success"
                                selectedKey={player.type}
                                onSelectionChange={(key) => {
                                    const nextPlayer = {
                                        ...player,
                                        type: key as (typeof MESSAGE_TYPE)[keyof typeof MESSAGE_TYPE],
                                    };
                                    setPlayer(nextPlayer);
                                }}
                            >
                                <Tab
                                    key={MESSAGE_TYPE.sender}
                                    title={
                                        <div
                                            className={
                                                player.type ===
                                                MESSAGE_TYPE.sender
                                                    ? 'text-[#ffffff]'
                                                    : 'text-black'
                                            }
                                        >
                                            {t('line_config_dashboard_sender')}
                                        </div>
                                    }
                                />
                                <Tab
                                    key={MESSAGE_TYPE.receiver}
                                    title={
                                        <div
                                            className={
                                                player.type ===
                                                MESSAGE_TYPE.receiver
                                                    ? 'text-[#ffffff]'
                                                    : 'text-black'
                                            }
                                        >
                                            {t(
                                                'line_config_dashboard_receiver'
                                            )}
                                        </div>
                                    }
                                />
                            </Tabs>
                        </div>
                    </div>
                </div>
                <Button
                    isIconOnly
                    color="success"
                    className="text-white hover:opacity-80"
                    onPress={() => {
                        onDrawerOpen();
                    }}
                >
                    <FiSettings />
                </Button>
            </div>

            <Drawer
                placement={isMobile ? 'top' : 'right'}
                isOpen={isDrawerOpen}
                onOpenChange={onDrawerOpenChange}
            >
                <DrawerContent>
                    <DrawerHeader>
                        {t('line_config_dashboard_title')}
                    </DrawerHeader>
                    <ConfigurationDashBoard />
                </DrawerContent>
            </Drawer>
        </CardFooter>
    );
}

export default ConfigDashboard;
