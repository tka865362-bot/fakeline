import useLineStore from '@/stores/line';
import { formatUnReadMessageCount } from '@/utils';
import { FiChevronLeft, FiPhone, FiSearch } from 'react-icons/fi';
import { GrMenu } from 'react-icons/gr';

export const LineHeader = () => {
    const store = useLineStore((state) => state);
    const { channel, setChannel } = store;
    const isShowUnReadMessageCount = channel.unReadCount > 0;

    function handleChangeChannelName(e: React.ChangeEvent<HTMLInputElement>) {
        const nextChannel = {
            ...channel,
            name: `${e.target.value}`,
        };
        setChannel(nextChannel);
    }

    return (
        <div className="flex h-[40px] w-[100%] items-center justify-between bg-[#8cabd9] px-1 font-bold">
            <div className="left flex items-center whitespace-nowrap text-[12px] text-[#202733]">
                <FiChevronLeft size={20} color="#202733" />
                {isShowUnReadMessageCount && (
                    <div className="mr-2">
                        {formatUnReadMessageCount(channel.unReadCount)}
                    </div>
                )}
                <input
                    value={channel.name}
                    className="channel-name max-w-[135px] bg-transparent"
                    onChange={handleChangeChannelName}
                />
            </div>

            <div className="right flex w-[75px] items-center justify-between">
                <FiSearch size={17} />
                <FiPhone size={17} />
                <GrMenu size={17} />
            </div>
        </div>
    );
};
